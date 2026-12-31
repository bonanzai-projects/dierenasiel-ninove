import type { Instrumentation } from "next";

/** Only bounded categories. Request paths, headers and exception text may contain private data. */
export const onRequestError: Instrumentation.onRequestError = (_error, request, context) => {
  const method = ["GET", "HEAD", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"].includes(request.method)
    ? request.method
    : "other";
  const scope = ["render", "route", "action", "proxy"].includes(context.routeType)
    ? context.routeType
    : "other";

  console.error(JSON.stringify({ event: "request_error", method, scope }));
};
