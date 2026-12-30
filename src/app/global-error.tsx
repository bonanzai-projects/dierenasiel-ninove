"use client";

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="nl">
      <body>
        <main role="alert" style={{ maxWidth: 560, margin: "12vh auto", padding: 24, fontFamily: "system-ui" }}>
          <h1>De pagina kon niet worden geladen</h1>
          <button type="button" onClick={() => retry()} style={{ padding: "0.75rem 1rem", font: "inherit" }}>
            Opnieuw proberen
          </button>
        </main>
      </body>
    </html>
  );
}
