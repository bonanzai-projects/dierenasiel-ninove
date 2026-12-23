import { vi } from "vitest";

/** Nabootsing van een interne PDF-route en de tijdelijke browser-URL in jsdom. */
export function stubPdfResponse() {
  const request = vi.fn(async () => new Response("%PDF", {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": "attachment" },
  }));
  vi.stubGlobal("fetch", request);
  vi.stubGlobal("URL", class extends URL {
    static createObjectURL = vi.fn(() => "blob:rapport");
    static revokeObjectURL = vi.fn();
  });
  return request;
}
