import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { register } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test, { after } from "node:test";

// The production module imports the Workers environment, unavailable in Node.
// Resolve only that binding to an in-process fixture. No live tokens or data.
const platform = "data:text/javascript,export%20const%20env%20%3D%20%7B%7D%3B";
register("data:text/javascript," + encodeURIComponent(`
  export async function resolve(specifier, context, next) {
    return specifier === "cloudflare:workers"
      ? { shortCircuit:true, url:${JSON.stringify(platform)} }
      : next(specifier, context);
  }`));
const { env } = await import(platform);
const { default: worker } = await import("../dist/server/index.js");
const database = new DatabaseSync(":memory:");
database.exec(await readFile(new URL("../drizzle/0000_calm_millenium_guard.sql", import.meta.url), "utf8"));
after(() => database.close());

function request(path, init = {}) {
  return worker.fetch(
    new Request("https://localhost" + path, init),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

async function render(path) {
  const response = await request(path, { headers: { accept: "text/html" } });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /^text\/html\b/i);
  const rendered = await response.text();
  assert.doesNotMatch(rendered, /codex-preview|href="\/?#home"/i);
  assert.match(rendered, /rel="icon" href="\/ka-32.png"/);
  return rendered;
}

test("home navigation keeps a clean root and opens the menu separately", async () => {
  const page = await render("/");
  assert.match(page, /href="\/" aria-current="page"/);
  assert.match(page, /href="\/menu" target="_blank" rel="noopener"/);
  assert.match(page, /href="https:\/\/aksapura.xyz\/"/);
  assert.match(page, /data-name="Karina Alie"/);
  for (const section of ["home", "heritage", "collection", "kitchen", "experience"]) {
    assert.ok(page.includes('id="' + section + '"'));
  }
});

test("catalogue can be opened directly without embedding stale sample prices", async () => {
  const page = await render("/menu?kategori=dim-sum");
  assert.match(page, /Jelajahi menu kami/);
  assert.match(page, /Kembali ke beranda/);
  assert.match(page, /Cari hidangan atau kategori/);
  assert.doesNotMatch(page, /Ayam Kung Pao/);
});

test("admin route renders, private changes still require a session", async () => {
  assert.match(await render("/admin"), /Menyiapkan ruang admin/);
  assert.equal((await request("/api/admin/menu")).status, 401);
  assert.equal((await request("/api/admin/menu", {method:"POST"})).status, 401);
  assert.deepEqual(await (await request("/api/admin/session")).json(), { authenticated: false });
});

test("the public menu reports unavailable storage and reflects the current database", async () => {
  assert.equal((await request("/api/menu")).status, 503);
  env.DB = {
    prepare(sql) {
      const stmt = database.prepare(sql);
      return {
        bind(...args) { return { run: () => stmt.run(...args) }; },
        first: () => stmt.get(),
        run: () => ({results: stmt.all()}),
      };
    },
    batch: async jobs => jobs.map(job => job.run()),
  };
  const response = await request("/api/menu");
  assert.equal(response.status, 200);
  const {categories} = await response.json();
  assert.ok(categories.length);
  for (const category of categories) {
    await access(new URL("../dist/client/food/" + category.id + ".webp", import.meta.url));
    for (const item of category.products) {
      assert.ok(item.name.id && item.name.en && item.price >= 0);
    }
  }
  const count = categories.length;
  database.prepare("DELETE FROM menu_categories WHERE id = ?").run(categories[0].id);
  const readBack = await (await request("/api/menu")).json();
  assert.equal(readBack.categories.length, count - 1);
  assert.equal(readBack.categories.some(category => category.id === categories[0].id), false);
});

test("an isolated admin login can read the menu and sign out", async () => {
  env.ADMIN_USERNAME = crypto.randomUUID();
  env.ADMIN_PASSWORD = crypto.randomUUID();
  env.ADMIN_SESSION_SECRET = crypto.randomUUID();
  try {
    const session = await request("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: env.ADMIN_USERNAME, password: env.ADMIN_PASSWORD }),
    });
    assert.equal(session.status, 200);
    const cookie = session.headers.get("set-cookie").split(";")[0];
    const headers = { cookie };
    assert.deepEqual(await (await request("/api/admin/session", { headers })).json(), { authenticated: true });
    const adminMenu = await request("/api/admin/menu", { headers });
    assert.equal(adminMenu.status, 200);
    assert.deepEqual(await adminMenu.json(), await (await request("/api/menu")).json());
    const logout = await request("/api/admin/logout", { method: "POST", headers });
    assert.equal(logout.status, 200);
    assert.match(logout.headers.get("set-cookie") || "", /Max-Age=0/i);
  } finally {
    delete env.ADMIN_USERNAME;
    delete env.ADMIN_PASSWORD;
    delete env.ADMIN_SESSION_SECRET;
  }
});
