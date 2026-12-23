"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { pdfDownloadUrl } from "@/lib/pdf/disposition";

interface DialogProps {
  src: string;
  title: string;
  onClose: () => void;
}

/** Ook bruikbaar voor routes met Content-Disposition attachment en X-Frame-Options DENY. */
function PdfViewerDialog({ src, title, onClose }: DialogProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let url: string | undefined;
    async function load() {
      try {
        const response = await fetch(src, {
          cache: "no-store",
          mode: "same-origin",
          signal: controller.signal,
        });
        const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
        if (!response.ok || type !== "application/pdf") throw new Error("Geen PDF");
        const file = await response.blob();
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(file);
        setPreview(url);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [src]);

  // Escape sluit, zoals de andere vensters in de backoffice.
  useEffect(() => {
    function opToets(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", opToets);
    return () => document.removeEventListener("keydown", opToets);
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[100] flex bg-black/70 p-2 sm:p-6"
      onClick={onClose}
    >
      <div
        className="mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-2">
          <h2 className="truncate text-sm font-semibold text-gray-900">{title}</h2>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={pdfDownloadUrl(src)}
              className="rounded-md border border-gray-300 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Downloaden
            </a>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md bg-[#1b4332] px-3 py-1 text-sm font-medium text-white hover:bg-[#2d6a4f]"
            >
              Sluiten
            </button>
          </div>
        </div>
        {failed ? (
          <p role="alert" className="p-4 text-sm text-red-700">
            De PDF kon niet worden geopend. Controleer of je nog aangemeld bent en probeer opnieuw.
          </p>
        ) : preview ? (
          <iframe title={title} src={preview} className="w-full flex-1 border-0" />
        ) : (
          <p role="status" className="p-4 text-sm text-gray-600">PDF laden…</p>
        )}
      </div>
    </div>,
    document.body,
  );
}

interface ButtonProps {
  /** Interne PDF-route die bij ?download=1 een download aanbiedt. */
  src: string;
  title: string;
  className?: string;
  children: ReactNode;
}

/** Een knop die de PDF in een venster in het programma opent. */
export default function PdfViewerButton({ src, title, className, children }: ButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && <PdfViewerDialog key={src} src={src} title={title} onClose={() => setOpen(false)} />}
    </>
  );
}
