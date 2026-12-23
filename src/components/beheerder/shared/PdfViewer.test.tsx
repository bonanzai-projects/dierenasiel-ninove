// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import PdfViewerButton from "./PdfViewer";

// Story 10.71 — een PDF bekijken in het programma, met de mogelijkheid om toch te downloaden.

function toonKnop(src = "/api/rapporten/bezoekrapport/7/pdf") {
  render(
    <PdfViewerButton src={src} title="Bezoekrapport 2026-09-01">
      Bekijken
    </PdfViewerButton>,
  );
}

describe("PdfViewerButton", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("%PDF", {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": "attachment" },
    })));
    vi.stubGlobal("URL", class extends URL {
      static createObjectURL = vi.fn(() => "blob:rapport");
      static revokeObjectURL = vi.fn();
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("toont niets van de PDF zolang er niet geklikt is", () => {
    toonKnop();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("opent een download als tijdelijke lokale PDF en ruimt hem op bij sluiten", async () => {
    toonKnop();
    fireEvent.click(screen.getByRole("button", { name: "Bekijken" }));

    const pdf = await screen.findByTitle("Bezoekrapport 2026-09-01");
    expect(pdf).toHaveAttribute("src", "blob:rapport");
    expect(fetch).toHaveBeenCalledWith("/api/rapporten/bezoekrapport/7/pdf",
      expect.objectContaining({ cache: "no-store" }));
    fireEvent.click(screen.getByRole("button", { name: "Sluiten" }));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:rapport");
  });

  it("toont geen HTML of onbevoegd antwoord in het venster", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response("login", { headers: { "Content-Type": "text/html" } }));
    toonKnop();
    fireEvent.click(screen.getByRole("button", { name: "Bekijken" }));
    expect(await screen.findByRole("alert")).toBeVisible();
    expect(document.querySelector("iframe")).toBeNull();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it("biedt een knop om toch te downloaden", () => {
    toonKnop();
    fireEvent.click(screen.getByRole("button", { name: "Bekijken" }));

    expect(screen.getByRole("link", { name: "Downloaden" })).toHaveAttribute(
      "href",
      "/api/rapporten/bezoekrapport/7/pdf?download=1",
    );
  });

  it("behoudt de zoekparameters bij downloaden", () => {
    toonKnop("/api/rapporten/bezoekrapporten/pdf?van=2026-01-01&tot=2026-09-13");
    fireEvent.click(screen.getByRole("button", { name: "Bekijken" }));

    expect(screen.getByRole("link", { name: "Downloaden" })).toHaveAttribute(
      "href",
      "/api/rapporten/bezoekrapporten/pdf?van=2026-01-01&tot=2026-09-13&download=1",
    );
  });

  it("sluit met de knop Sluiten", () => {
    toonKnop();
    fireEvent.click(screen.getByRole("button", { name: "Bekijken" }));
    fireEvent.click(screen.getByRole("button", { name: "Sluiten" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("sluit met Escape", () => {
    toonKnop();
    fireEvent.click(screen.getByRole("button", { name: "Bekijken" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
