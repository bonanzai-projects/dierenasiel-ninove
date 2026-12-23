// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { stubPdfResponse } from "../shared/pdf-viewer-fixture";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("van=2026-01-01&tot=2026-09-13"),
}));

import ReportExportBar from "./ReportExportBar";

afterEach(() => { vi.unstubAllGlobals(); });

describe("ReportExportBar", () => {
  it("gebruikt standaard de viewer met de geselecteerde filters", async () => {
    const request = stubPdfResponse();
    render(<ReportExportBar pdfUrl="/api/rapporten/kennels/pdf" filenamePrefix="kennelbezetting" />);

    expect(screen.queryByRole("link")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /PDF bekijken/ }));
    expect(request).toHaveBeenCalledWith(
      "/api/rapporten/kennels/pdf?van=2026-01-01&tot=2026-09-13", expect.any(Object),
    );
    expect(await screen.findByTitle("Rapport")).toHaveAttribute("src", "blob:rapport");
  });

  it("behoudt de specifieke titel en datums van een rapport", async () => {
    const request = stubPdfResponse();
    render(
      <ReportExportBar
        pdfUrl="/api/rapporten/bezoekrapporten/pdf"
        filenamePrefix="bezoekrapporten"
        pdfTitle="R11 — Bezoekrapporten contractdierenarts"
      />,
    );

    expect(screen.queryByRole("link", { name: /PDF Export/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /PDF bekijken/ }));
    expect(request).toHaveBeenCalledWith(
      "/api/rapporten/bezoekrapporten/pdf?van=2026-01-01&tot=2026-09-13", expect.any(Object),
    );
    expect(await screen.findByTitle("R11 — Bezoekrapporten contractdierenarts")).toHaveAttribute("src", "blob:rapport");
    expect(screen.getByRole("link", { name: "Downloaden" })).toHaveAttribute(
      "href", "/api/rapporten/bezoekrapporten/pdf?van=2026-01-01&tot=2026-09-13&download=1",
    );
  });
});
