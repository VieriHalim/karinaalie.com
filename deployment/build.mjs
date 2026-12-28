// Static restaurant pages for Netlify. Only mount React inside the restaurant's
// own element, leaving other document-level elements alone.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const deployment = fileURLToPath(new URL(".", import.meta.url));
const site = join(deployment, "..", "site");
const require = createRequire(join(site, "package.json"));
const { build } = require("vite");
const staging = mkdtempSync(join(site, "pages-build-"));
const output = join(deployment, "out");
const pages = { index: "./app/page", menu: "./app/menu/page", admin: "./app/admin/page" };
const cwd = process.cwd();

try {
  for (const source of [
    "app", "components", "hooks", "public", "vendor", "postcss.config.mjs", "tsconfig.json",
    "lib/menu-data.ts", "lib/food-photos.ts", "lib/home-copy.ts", "lib/utils.ts"
  ]) {
    cpSync(join(site, source), join(staging, source), {
      recursive: true,
      filter: path => path !== join(site, "app/api") && path !== join(site, "app/chatgpt-auth.ts")
    });
  }
  // The export can outlive New Year. Use the same year for pre-render and
  // hydration, then read the visitor's clock after React has attached.
  const year = new Date().getFullYear();
  writeFileSync(join(staging, "lib/display-year.tsx"), `
    import { useEffect, useState } from "react";
    export function DisplayYear({ since = 0 }: { since?: number }) {
      const [year, setYear] = useState(${year});
      useEffect(() => setYear(new Date().getFullYear()), []);
      return <>{year - since}</>;
    }
  `);
  for (const file of ["app/page.tsx", "components/restaurant.tsx"]) {
    const path = join(staging, file);
    const source = readFileSync(path, "utf8");
    const adjusted = source
      .replace("{new Date().getFullYear() - 1992}", "<DisplayYear since={1992} />")
      .replace("{new Date().getFullYear()}", "<DisplayYear />");
    if (source !== adjusted) {
      writeFileSync(path, adjusted.replace('import ', 'import { DisplayYear } from "@/lib/display-year";\nimport '));
    }
  }
  process.chdir(staging);
  process.env.NODE_ENV = "production";
  const config = {
    configFile: false, root: staging, resolve: { alias: {
      "@": staging,
      "tailwindcss": join(site, "node_modules/tailwindcss/index.css"),
      "tw-animate-css": join(site, "node_modules/tw-animate-css/dist/tw-animate.css"),
    } },
    logLevel: "warn", clearScreen: false
  };
  const entries = Object.entries(pages);
  const imports = entries.map(([name, file]) => `import ${name} from "${file}";`).join("\n");

  // Use the existing layout for the preferences script, font and icon metadata.
  writeFileSync("prerender.tsx", `
    import { renderToString, renderToStaticMarkup } from "react-dom/server";
    import Layout, { metadata, viewport } from "./app/layout";
    ${imports}
    const pages = { index, menu, admin };
    export function render(name: keyof typeof pages) {
      const Page = pages[name];
      const markup = renderToString(<Page />);
      // React adds image hints ahead of the page. Keep them outside the root.
      const hints = markup.match(/^(?:<link [^>]+>)+/)?.[0] || "";
      const page = markup.slice(hints.length);
      const icons = metadata.icons as { icon: {url:string, sizes:string, type:string}[], shortcut:string, apple:string };
      const head = renderToStaticMarkup(<>
        <meta charSet="utf-8" />
        <meta name="viewport" content={"width="+viewport.width+", initial-scale="+viewport.initialScale+", viewport-fit="+viewport.viewportFit} />
        <title>{String(metadata.title)}</title>
        <meta name="description" content={String(metadata.description)} />
        {icons.icon.map(v => <link key={v.url} rel="icon" href={v.url} sizes={v.sizes} type={v.type} />)}
        <link rel="shortcut icon" href={icons.shortcut} />
        <link rel="apple-touch-icon" href={icons.apple} />
      </>);
      const html = renderToStaticMarkup(<Layout><div id="karina-root" dangerouslySetInnerHTML={{__html:page}} /></Layout>);
      return "<!doctype html>" + html.replace("<head>", "<head>" + head + hints);
    }`);

  for (const [name, file] of entries) {
    writeFileSync(name + ".tsx", `
      import { hydrateRoot } from "react-dom/client";
      import Page from "${file}";
      import "./app/globals.css";
      hydrateRoot(document.getElementById("karina-root")!, <Page />);
    `);
  }
  execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"), "--noEmit", "--incremental", "false"], { stdio: "inherit" });
  await build({ ...config, build: {
    copyPublicDir: false,
    ssr: join(staging, "prerender.tsx"), outDir: "server-only",
    rolldownOptions: { output: { entryFileNames: "render.mjs" } }
  }});
  const { render } = await import(pathToFileURL(join(staging, "server-only/render.mjs")));
  for (const [name] of entries) {
    const entry = '<script type="module" src="/' + name + '.tsx"></script>';
    writeFileSync(name + ".html", render(name).replace("</body>", entry + "</body>"));
  }
  await build({ ...config, build: {
    outDir: "static-output", cssCodeSplit: false, sourcemap: false,
    rolldownOptions: { input: entries.map(([name]) => join(staging, name + ".html")) }
  }});
  const homeHTML = readFileSync("static-output/index.html", "utf8");
  const title = homeHTML.match(/<title>([^<]+)<\/title>/)?.[1] || "Karina Alie";
  writeFileSync("static-output/404.html", '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 • ' + title + '</title></head><body style="text-align:center;background:#fcf6eb;color:#591016;padding:18vh 1rem"><img width="72" src="/ka-192.png" alt="Karina Alie"><h1>Halaman tidak ditemukan</h1><a href="/">Kembali ke beranda</a> · <a href="/menu">Lihat menu</a></body></html>');
  // Allow JavaScript only from the compiled assets, not other same-origin
  // routes (uploads, API responses or host-injected widgets). Keep the small
  // preferences script synchronous so the first paint uses the correct theme.
  const origins = new Set(["https://karina-alie.netlify.app"]);
  for (const url of [process.env.URL, process.env.DEPLOY_URL, process.env.DEPLOY_PRIME_URL]) {
    if (url && new URL(url).protocol === "https:") origins.add(new URL(url).origin);
  }
  const preferences = homeHTML.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  if (!preferences?.includes("karina-theme") || !preferences.includes("karina-language")) {
    throw new Error("Check the preferences script before publishing");
  }
  const digest = createHash("sha256").update(preferences).digest("base64");
  const scripts = [...Array.from(origins, origin => origin + "/assets/"), "'sha256-" + digest + "'"];
  // Netlify uses the more specific /admin header in place of the wildcard.
  const policy = "script-src " + scripts.join(" ") + "; base-uri 'self'; object-src 'none'";
  const headers = readFileSync(join(deployment, "_headers"), "utf8");
  writeFileSync("static-output/_headers", headers.replaceAll("{{APP_POLICY}}", policy));
  cpSync(join(deployment, "_redirects"), "static-output/_redirects");
  rmSync(output, { recursive: true, force: true });
  cpSync("static-output", output, { recursive: true });
} finally {
  process.chdir(cwd);
  rmSync(staging, { recursive: true, force: true });
}
