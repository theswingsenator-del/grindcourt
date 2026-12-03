import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

test("the offline cache serves the public walkthrough and excludes account data", async () => {
  const source = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  const handlers = new Map();
  const origin = "https://example.test";
  const cached = new Response("public walkthrough");
  vm.runInNewContext(source, {
    self: { location: { origin }, addEventListener: (event, handler) => handlers.set(event, handler) },
    URL, Response, fetch: async () => { throw new Error("offline"); },
    caches: { match: async () => cached },
  });
  async function intercept(url, headers) {
    let response;
    handlers.get("fetch")({
      request: new Request(new URL(url, origin), { headers }),
      respondWith: pending => { response = pending; },
    });
    return response;
  }
  assert.equal(await intercept("/walkthrough.html"), cached);
  for (const path of ["/", "/ledger", "/review", "/api/settings", "https://external.test/icons/icon.png"]) {
    assert.equal(await intercept(path), undefined);
  }
  assert.equal(await intercept("/walkthrough.html", { rsc: "1" }), undefined);
});
