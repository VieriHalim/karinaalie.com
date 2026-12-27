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
database.exec(await readFile(new URL("../drizzle/0001_karina_printed_menu.sql", import.meta.url), "utf8"));
after(() => database.close());

// Stand in for the Worker binding. A D1 batch either commits all its queries or none.
const fixture = {
  prepare(sql) {
    const stmt = database.prepare(sql);
    const query = (...args) => ({
      first: () => stmt.get(...args),
      run: () => ({ results: stmt.all(...args) }),
    });
    return { ...query(), bind: query };
  },
  async batch(jobs) {
    database.exec("BEGIN");
    try {
      const result = jobs.map(job => job.run());
      database.exec("COMMIT");
      return result;
    } catch (err) {
      database.exec("ROLLBACK");
      throw err;
    }
  },
};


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
  const page = await render("/menu?kategori=shrimp");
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

test("the homepage and catalogue link to the exact storefronts", async () => {
  for (const path of ["/", "/menu"]) {
    const page = await render(path);
    for (const url of [
      "https://gofood.co.id/jakarta/restaurant/resto-karina-alie-bandengan-utara-4858a575-4ed6-44f9-8506-11870fe65afe",
      "https://dineout.grab.com/id/id/restaurants/karina-alie-chinese-food-pejagalan--6-C3KTGJ4BMBVBJE",
    ]) assert.ok(page.includes('href="' + url + '" target="_blank" rel="noopener noreferrer"'));
    assert.doesNotMatch(page, /contoh sajian|katalog final|Daging &amp; Dim Sum/);
  }
});

test("storage issues roll back a menu release, and a retry archives only the examples", async () => {
  assert.equal((await request("/api/menu")).status, 503);
  env.DB = fixture;
  database.exec(`
    INSERT INTO menu_categories VALUES ('dim-sum','Dim Sum','Dim Sum','meat','/menu-meat.png','50%',2,1,1,NULL);
    INSERT INTO menu_products VALUES ('hargow','dim-sum','Hakau','Hargow','','',48000,NULL,1,1,1,NULL);
    INSERT INTO menu_categories VALUES ('soup','Sup','Sup','comfort','/menu-vegetable.png','50%',9,1,1,NULL);
    CREATE TRIGGER fail_load BEFORE INSERT ON menu_products WHEN NEW.id = 'ka-soup-1'
      BEGIN SELECT RAISE(ABORT,'test rollback'); END;
  `);
  assert.equal((await request("/api/menu")).status, 503);
  assert.equal(database.prepare("SELECT COUNT(*) n FROM menu_releases").get().n, 0);
  assert.equal(database.prepare("SELECT archived_at FROM menu_products WHERE id='hargow'").get().archived_at, null);
  database.exec("DROP TRIGGER fail_load");
  const response = await request("/api/menu");
  assert.equal(response.status, 200);
  const {categories} = await response.json();
  assert.equal(categories.length, 14);
  assert.equal(categories.some(c => c.id === "dim-sum"), false);
  assert.equal(database.prepare("SELECT COUNT(*) n FROM menu_products WHERE archived_at IS NOT NULL").get().n, 1);
  assert.equal((await request("/api/menu")).status, 200);
  assert.equal(database.prepare("SELECT COUNT(*) n FROM menu_releases").get().n, 1);
});

test("the 103 printed menu prices match in category order, including drinks and pork by weight", async () => {
  env.DB = fixture;
  const { categories } = await (await request("/api/menu")).json();
  const expectedInThousands = {
    vegetable: [70,45,40,65,65,65,70,70,60,50,65,70,70,70,50],
    shrimp: [100,100,100,100,100,100],
    pork: [85,85,85,85,80,80],
    soup: [85,80,70,75,85,65,85,85],
    steak: [75,85,85,100],
    porridge: [35,45,45],
    drinks: [8,16,5,6,7,16,16,20,20,20],
    rice: [58,58,50,50,70,58,45,55,55,40,55],
    noodle: [48,45,50,50,50,50,50,55],
    squid: [85,85,85,85,85,85,85],
    chicken: [75,75,75,75,75,75,75,75],
    fish: [115,110,115,115,115,115,115],
    frog: [85,85,85,85],
    other: [75,75,70,70,45,60],
  };
  assert.deepEqual(categories.map(c => c.id).sort(), Object.keys(expectedInThousands).sort());
  const products = categories.flatMap(category => category.products);
  assert.equal(products.length, 103);
  assert.equal(new Set(products.map(p => p.name.id)).size, 103);
  assert.deepEqual(products.filter(p => p.name.id.endsWith("/ons")).map(p => p.name.id), ["Chasio/ons", "Siobak/ons"]);
  for (const category of categories) {
    await access(new URL("../dist/client" + category.image, import.meta.url));
    assert.deepEqual(category.products.map(p => p.price), expectedInThousands[category.id].map(n => n*1000));
    assert.ok(category.products.every(item => item.name.id && item.name.en));
  }
});

test("an isolated admin login can read the menu and sign out", async () => {
  env.DB = fixture;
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
    const save = await request("/api/admin/menu", {
      method: "POST", headers: { cookie, "content-type": "application/json" },
      body: JSON.stringify({ action: "saveProduct", product: {
        id: "ka-drinks-1", categoryId: "drinks", nameId: "Aqua", nameEn: "Aqua", price: 9600,
      } }),
    });
    assert.equal(save.status, 200);
    const reread = await (await request("/api/menu")).json();
    assert.equal(reread.categories.find(c => c.id === "drinks").products[0].price, 9600);
    database.prepare("UPDATE menu_products SET price=8000 WHERE id='ka-drinks-1'").run();
    const logout = await request("/api/admin/logout", { method: "POST", headers });
    assert.equal(logout.status, 200);
    assert.match(logout.headers.get("set-cookie") || "", /Max-Age=0/i);
  } finally {
    delete env.ADMIN_USERNAME;
    delete env.ADMIN_PASSWORD;
    delete env.ADMIN_SESSION_SECRET;
  }
});

test("uploaded photos and operator dishes survive onboarding, subsequent deletions stay deleted", async () => {
  env.DB = fixture;
  database.exec(`
    DELETE FROM menu_products;
    DELETE FROM menu_categories;
    DELETE FROM menu_releases;
    INSERT INTO menu_categories VALUES ('chicken','Ayam','Chicken','meat','/api/media/chef','70%',1,1,2,NULL);
    INSERT INTO menu_products VALUES ('kung-pao','chicken','Kreasi','Special','','',56000,'/api/media/dish',1,1,2,NULL);
  `);
  const first = await (await request("/api/menu")).json();
  const chicken = first.categories.find(c => c.id === "chicken");
  assert.equal(chicken.image, "/api/media/chef");
  assert.ok(chicken.products.some(p => p.name.id === "Kreasi" && p.image === "/api/media/dish"));
  database.exec("DELETE FROM menu_categories");
  assert.deepEqual((await (await request("/api/menu")).json()).categories, []);
});
