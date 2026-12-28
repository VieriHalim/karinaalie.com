import { test } from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "deployment", "out");
const read = path => readFileSync(join(output, path), "utf8");
const pages = ["index.html", "menu.html", "admin.html"];

test("Only built JS and the exact preferences script can run on the public site", () => {
  const headers = read("_headers");
  const rule = headers.split("/admin\n")[0].match(/Content-Security-Policy: script-src ([^;\n]+)/);
  assert.ok(rule, "Missing global script policy");
  const sources = rule[1].split(/\s+/);
  assert.ok(sources.includes("https://karina-alie.netlify.app/assets/"));
  const approved = sources.pop();
  for (const source of sources) assert.match(source, /^https:\/\/[a-z0-9.-]+\/assets\/$/);
  for (const file of [...pages, "404.html"]) {
    const scripts = [...read(file).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
    assert.equal(scripts.length, file === "404.html" ? 0 : 2);
    for (const [, attrs, body] of scripts) {
      if (attrs.includes("src=")) {
        assert.match(attrs, /src="\/assets\/[\w.-]+\.js"/);
        assert.equal(body, "");
      } else {
        assert.match(body, /karina-theme/);
        assert.match(body, /karina-language/);
        assert.equal(approved, "'sha256-" + createHash("sha256").update(body).digest("base64") + "'");
      }
    }
  }
  assert.doesNotMatch(headers, /\{\{/);
  for (const file of ["index.html","menu.html"]) {
    assert.match(read(file), /Powered by <a href="https:\/\/aksapura\.xyz\/"/);
  }
});

test("The admin-specific policy keeps the full script policy and prevents embedding", () => {
  const policies = [...read("_headers").matchAll(/^  Content-Security-Policy: (.+)$/gm)].map(m => m[1]);
  assert.equal(policies.length, 2);
  assert.equal(policies[1], policies[0] + "; frame-ancestors 'none'");
  assert.match(read("_headers"), /\/admin\n  X-Robots-Tag: noindex, nofollow\n  Content-Security-Policy: script-src /);
});

test("All three entry points use the local JS, CSS, images and fonts", () => {
  const redirects = read("_redirects").split("\n");
  assert.ok(redirects.includes("/menu /menu.html 200"));
  assert.ok(redirects.includes("/admin /admin.html 200"));
  const publicDir = join(root, "site", "public");
  for (const asset of readdirSync(publicDir, { recursive: true })) {
    assert.ok(existsSync(join(output, asset)), "Missing public asset " + asset);
  }
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<script[^>]+src="\/assets\//);
    assert.match(html, /href="\/assets\/[^"]+\.css/);
    assert.match(html, /href="\/ka-32\.png"/);
    assert.match(html, /karina-theme/);
    assert.equal(html.match(/id="karina-root"/g)?.length, 1);
    assert.match(html, /<body><div id="karina-root"><(?:div|main) class="(?:restaurant|catalogue|admin-auth)"/);
    assert.match(html, /<script type="module"[^>]+src="\/assets\//);
    assert.doesNotMatch(html, /self\.__next_f|prerender\.tsx|server-only\//);
    assert.match(html, /<meta name="viewport"[^>]*width=device-width/);
    assert.match(html, /karina-language/);
    for (const [, asset] of html.matchAll(/\b(?:src|href)="(\/[^"]*\.[a-z0-9]+)(?:\?[^"]*)?"/gi)) {
      assert.ok(existsSync(join(output, asset)), "Broken asset on " + page + " at " + asset);
    }
  }
});

test("Restaurant navigation, ordering links and admin loading screen", () => {
  const home = read("index.html");
  const menu = read("menu.html");
  assert.match(home, /data-name="Karina Alie"/);
  assert.match(home, /href="\/menu" target="_blank"/);
  assert.doesNotMatch(home, /href="\/?#home"/i);
  assert.match(menu, /Cari hidangan atau kategori/);
  assert.match(menu, /Kembali ke beranda/);
  for (const html of [home, menu]) {
    assert.match(html, /href="https:\/\/gofood\.co\.id\/jakarta\/restaurant\/resto-karina-alie-bandengan-utara-4858a575-4ed6-44f9-8506-11870fe65afe"/);
    assert.match(html, /href="https:\/\/dineout\.grab\.com\/id\/id\/restaurants\/karina-alie-chinese-food-pejagalan--6-C3KTGJ4BMBVBJE"/);
  }
  assert.match(read("admin.html"), /Menyiapkan ruang admin/);
});

test("Only the restaurant API is forwarded and no private data is exported", () => {
  const expected = ["/api/menu", "/api/admin/login", "/api/admin/logout", "/api/admin/session",
    "/api/admin/menu", "/api/admin/upload", "/api/media/menu/*"];
  const redirects = read("_redirects").trim().split("\n").map(line => line.split(/\s+/));
  const api = redirects.filter(([source]) => source.startsWith("/api/"));
  assert.deepEqual(api.map(rule => rule[0]).sort(), expected.sort());
  assert.equal(redirects.length, expected.length + 2);
  for (const [source, destination, status] of api) {
    assert.equal(status, "200");
    assert.equal(destination, "https://karina-alie.wealthbyvier-7393.chatgpt.site" + source.replace("*", ":splat"));
  }
  assert.match(read("_headers"), /X-Robots-Tag: noindex/);
  for (const file of readdirSync(output, { recursive: true })) {
    assert.doesNotMatch(file, /(^|\/)(api|worker|drizzle|\.openai|\.git|\.env[^/]*|node_modules)(\/|$)|\.(?:sqlite|db|pem|sql|map)$/);
    if (/\.(js|html|txt)$/.test(file)) {
      assert.doesNotMatch(read(file), /ADMIN_SESSION_SECRET|ADMIN_PASSWORD|karina_admin_session|cloudflare:workers/);
    }
  }
});

test("Public assets used by CSS, JS and the full menu exist", () => {
  for (const file of readdirSync(join(output,"assets"))) {
    if (!file.endsWith(".css")) continue;
    const css = read("assets/" + file);
    for (const [, name] of css.matchAll(/url\(["']?(\/[^)'"]+)/g)) {
      assert.ok(existsSync(join(output, name)), "Missing stylesheet asset " + name);
    }
  }
  for (const id of ["rice","noodle","chicken","fish","shrimp","squid","pork","frog","steak","vegetable","soup","porridge","other","drinks"]) {
    assert.ok(existsSync(join(output,"food",id+".webp")), "Missing menu image " + id);
  }
});
