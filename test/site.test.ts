import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer, type Server } from "node:http";
import { after, before, test } from "node:test";

// runs the production build against a small fake api, no database or keys needed.
// start it with `npm run test:site`, that builds with the two urls below first
const SITE = "http://127.0.0.1:3099";
const API_PORT = 5099;

const ITEM = "64b7f0c2a1b2c3d4e5f60718";
const SHOP = "64b7f0c2a1b2c3d4e5f60719";
const vendor = { _id: SHOP, name: "Test Slice House", image: null, itemCount: 1, locations: ["Soho, London"], ratingAvg: 4.5, ratingCount: 2 };
const item = {
  _id: ITEM,
  itemName: "Test Margherita",
  description: "Tomato, mozzarella and basil",
  price: 12,
  category: "Classic Pizzas",
  images: [],
  vendor,
};
const answers: Record<string, unknown> = {
  [`/api/menu/${ITEM}`]: { item },
  "/api/vendors": { vendors: [vendor] },
  [`/api/vendors/${SHOP}`]: { vendor, items: [item] },
};

let api: Server;
let site: ChildProcess;

before(async () => {
  api = createServer((req, res) => {
    const body = answers[req.url ?? ""];
    res.writeHead(body ? 200 : 404, { "content-type": "application/json" });
    res.end(JSON.stringify(body ?? { message: "Not found" }));
  });
  await new Promise<void>((resolve) => api.listen(API_PORT, "127.0.0.1", resolve));

  site = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3099"], {
    env: { ...process.env, BETTER_AUTH_SECRET: "only-for-tests-only-for-tests-only" },
    stdio: "inherit",
  });
  for (let i = 0; i < 60; i++) {
    if (await fetch(`${SITE}/robots.txt`).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("the site didn't start");
});

after(() => {
  site?.kill();
  api?.close();
  api?.closeAllConnections();
});

// link preview bots get all the meta tags in the first response
const asBot = async (path: string) => (await fetch(SITE + path, { headers: { "user-agent": "facebookexternalhit/1.1" } })).text();
const meta = (html: string, name: string) => new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`).exec(html)?.[1];

test("public pages open without an account", async () => {
  for (const path of ["/", "/menu", "/vendors", "/signin", "/signup"]) {
    assert.equal((await fetch(SITE + path, { redirect: "manual" })).status, 200, path);
  }
});

test("private pages send guests to sign in and remember where they were going", async () => {
  for (const path of ["/dashboard", "/dashboard/admin/users", `/menu/${ITEM}`, "/payment/success", "/welcome"]) {
    const res = await fetch(SITE + path, { redirect: "manual" });
    assert.equal(res.status, 307, path);
    const to = new URL(res.headers.get("location")!, SITE);
    assert.equal(to.pathname, "/signin");
    assert.equal(to.searchParams.get("redirect"), path);
  }
});

test("a shared pizza link shows the pizza, even though the page needs a login", async () => {
  const html = await asBot(`/menu/${ITEM}`);
  assert.equal(meta(html, "og:title"), "Test Margherita from Test Slice House");
  assert.equal(meta(html, "twitter:card"), "summary_large_image");
  assert.equal(meta(html, "og:image"), `${SITE}/menu/${ITEM}/opengraph-image`);
});

test("shop pages have their own preview", async () => {
  const html = await asBot(`/vendors/${SHOP}`);
  assert.equal(meta(html, "og:title"), "Test Slice House | PizzaHub");
  assert.match(meta(html, "og:image") ?? "", new RegExp(`/vendors/${SHOP}/opengraph-image`));
});

test("preview pictures are real jpegs, also for things that don't exist", async () => {
  for (const path of [`/menu/${ITEM}`, `/vendors/${SHOP}`, "/menu/nope", "/vendors/nope"]) {
    const res = await fetch(`${SITE}${path}/opengraph-image`);
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get("content-type"), "image/jpeg");
    const bytes = new Uint8Array(await res.arrayBuffer());
    assert.deepEqual([...bytes.slice(0, 2)], [0xff, 0xd8]);
    assert.ok(bytes.length < 300_000, `${path} is ${bytes.length} bytes`);
  }
});

test("robots and sitemap", async () => {
  const robots = await (await fetch(`${SITE}/robots.txt`)).text();
  assert.match(robots, /Disallow: \/dashboard/);
  assert.match(robots, new RegExp(`Sitemap: ${SITE}/sitemap.xml`));
  const sitemap = await (await fetch(`${SITE}/sitemap.xml`)).text();
  assert.match(sitemap, new RegExp(`${SITE}/menu<`));
  assert.ok(!sitemap.includes("/dashboard"));
});
