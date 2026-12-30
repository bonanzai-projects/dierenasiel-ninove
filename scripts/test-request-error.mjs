import assert from "node:assert/strict";
import { test } from "node:test";
import { onRequestError } from "../src/instrumentation.ts";

for (const [method, routeType, expected] of [
  ["GET", "render", { method: "GET", scope: "render" }],
  ["POST", "action", { method: "POST", scope: "action" }],
  ["unexpected value", "unknown", { method: "other", scope: "other" }],
]) {
  test("request error logs only safe categories for " + routeType, async (t) => {
    const log = t.mock.method(console, "error", () => {});
    const privateValue = "private@example.invalid";
    const error = new Error(privateValue);
    await onRequestError(
      error,
      { method, path: "/sign-in?email=" + privateValue, headers: { cookie: privateValue } },
      { routeType, routePath: privateValue, routerKind: "App Router" },
    );
    assert.equal(log.mock.calls.length, 1);
    const args = log.mock.calls[0].arguments;
    assert.equal(args.length, 1);
    assert.deepEqual(JSON.parse(args[0]), { event: "request_error", ...expected });
  });
}
