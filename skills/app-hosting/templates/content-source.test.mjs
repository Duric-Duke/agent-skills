import { test } from "node:test"; import assert from "node:assert/strict";
import { contentSource, mergeFlat } from "./content-source.mjs";
const defaults = { phone: "011 000 0000", email: "info@example.org" };
test("CMS values win when present, empty ones keep defaults", async () => {
  const c = contentSource({ defaults, fetchCms: async () => ({ phone: "012 111 1111", email: "" }), merge: mergeFlat, cacheSeconds: 60 });
  assert.deepEqual(await c.get(), { phone: "012 111 1111", email: "info@example.org" });
});
test("CMS down from the start serves defaults", async () => {
  const c = contentSource({ defaults, fetchCms: async () => { throw new Error("ECONNREFUSED"); }, merge: mergeFlat, log: () => {} });
  assert.deepEqual(await c.get(), defaults);
});
test("CMS going down later keeps the last good copy, and defaults are never mutated", async () => {
  let up = true;
  const c = contentSource({ defaults, fetchCms: async () => { if (!up) throw new Error("down"); return { phone: "012 111 1111" }; }, merge: mergeFlat, cacheSeconds: 0, log: () => {} });
  await c.get(); up = false;
  assert.equal((await c.get()).phone, "012 111 1111");
  assert.equal(defaults.phone, "011 000 0000");
});
test("no CMS configured returns defaults", async () => {
  assert.equal(await contentSource({ defaults, merge: mergeFlat }).get(), defaults);
});
test("concurrent requests share one fetch", async () => {
  let calls = 0;
  const c = contentSource({ defaults, fetchCms: async () => { calls++; await new Promise(r => setTimeout(r, 20)); return {}; }, merge: mergeFlat });
  await Promise.all([c.get(), c.get(), c.get()]);
  assert.equal(calls, 1);
});
