import { strict as assert } from "node:assert";
import { test } from "node:test";
import { checkProduction } from "./production.mjs";

const sha = "a".repeat(40);
const token = "test-token";
const status = {
  creator: { login: "vercel[bot]" },
  context: "Vercel",
  state: "success",
  target_url: "https://vercel.com/bonanzai-projects/dierenasiel-app/Ab12",
};
const page = `<!DOCTYPE html><html data-dpl-id="dpl_Ab12" lang="nl-BE">
  <title>Login | Dierenasiel Ninove</title>
  <form><input type="email"/><input id="password" type="password"/></form></html>`;
const html = (body = page, code = 200) =>
  new Response(body, { status: code, headers: { "content-type": "text/html; charset=utf-8" } });

function probe(...responses) {
  const calls = [];
  const run = checkProduction({
    sha, token, attempts: responses.length, intervalMs: 0,
    request: async (url, options) => {
      calls.push({ url, options });
      const item = responses.shift();
      if (item instanceof Error) throw item;
      return item;
    },
  });
  return { calls, run };
}

test("checks the exact commit and public login without disclosing credentials", async () => {
  const { calls, run } = probe(Response.json([status]), html());
  assert.equal(await run, "dpl_Ab12");
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, `https://api.github.com/repos/bonanzai-projects/dierenasiel-ninove/commits/${sha}/statuses?per_page=100`);
  assert.equal(new Headers(calls[0].options.headers).get("authorization"), "Bearer " + token);
  assert.equal(calls[1].url, "https://dierenasiel-app.vercel.app/login");
  assert.equal(new Headers(calls[1].options.headers).has("authorization"), false);
  for (const { options } of calls) {
    assert.equal(options.redirect, "error");
    assert.ok(options.signal instanceof AbortSignal);
    assert.equal(options.method ?? "GET", "GET");
  }
});

test("waits for the newest status, a matching alias and recovery from network errors", async () => {
  const { run, calls } = probe(
    Response.json([{ ...status, state: "pending" }, status]),
    Response.json([status]), html(page.replace("Ab12", "Old")),
    new Error("offline"), Response.json([status]), html(),
  );
  assert.equal(await run, "dpl_Ab12");
  assert.equal(calls.length, 6);
});

test("rejects invalid commit IDs before any request", async () => {
  await assert.rejects(checkProduction({ sha: "master", token, request: assert.fail }), /SHA/);
});

test("rejects unknown status sources, other projects and unsuccessful releases", async () => {
  for (const bad of [
    { creator: { login: "other" } }, { context: "Vercel Preview" },
    { target_url: status.target_url.replace("dierenasiel-app", "other") },
    { target_url: "https://example.org/Ab12" }, { state: "failure" },
  ]) {
    const { run, calls } = probe(Response.json([{ ...status, ...bad }]));
    await assert.rejects(run);
    assert.equal(calls.length, 1);
  }
});

test("an HTTP success alone does not prove that the correct application is live", async () => {
  for (const response of [
    html(page, 302), html(page, 503), html(page.replace("Ab12", "ab12")),
    html(page.replace("data-dpl-id", "id")), html(page.replace("Dierenasiel Ninove", "Vercel")),
    html(page.replace('type="password"', 'type="text"')), html(page.replace("email", "text")),
    new Response(page), html("Maintenance"),
  ]) {
    const { run } = probe(Response.json([status]), response);
    await assert.rejects(run);
  }
});

test("bounds retries and keeps response text and raw errors out of logs", async () => {
  const { run, calls } = probe(new Error(token), new Error(token));
  await assert.rejects(run, (error) => !error.message.includes(token));
  assert.equal(calls.length, 2);
});
