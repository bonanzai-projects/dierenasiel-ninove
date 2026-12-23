// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("van=2026-01-01&tot=2026-09-13"),
}));

import ReportExportBar from "./ReportExportBar";

vi.mock("@/components/beheerder/shared/PdfViewer", () => ({
  default: ({ src, title }: { src: string; title: string }) => (
    <button data-src={src} title={title}>PDF bekijken</button>
  ),
}));

describe("ReportExportBar", () => {
  it("gebruikt standaard de viewer met de geselecteerde filters", () => {
    render(<ReportExportBar pdfUrl="/api/rapporten/kennels/pdf" filenamePrefix="kennelbezetting" />);

    expect(screen.getByRole("button", { name: /PDF bekijken/ })).toHaveAttribute(
      "data-src",
      "/api/rapporten/kennels/pdf?van=2026-01-01&tot=2026-09-13",
    );
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("behoudt de specifieke titel en datums van een rapport", () => {
    render(
      <ReportExportBar
        pdfUrl="/api/rapporten/bezoekrapporten/pdf"
        filenamePrefix="bezoekrapporten"
        pdfTitle="R11 — Bezoekrapporten contractdierenarts"
      />,
    );

    expect(screen.queryByRole("link", { name: /PDF Export/ })).toBeNull();
    const button = screen.getByRole("button", { name: /PDF bekijken/ });
    expect(button).toHaveAttribute("title", "R11 — Bezoekrapporten contractdierenarts");
    expect(button).toHaveAttribute("data-src",
      "/api/rapporten/bezoekrapporten/pdf?van=2026-01-01&tot=2026-09-13",
    );
  });
});
