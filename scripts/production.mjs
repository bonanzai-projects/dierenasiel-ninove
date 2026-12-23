import { setTimeout as wait } from "node:timers/promises";

const repo = "bonanzai-projects/dierenasiel-ninove";
const login = "https://dierenasiel-app.vercel.app/login";
const target = /^https:\/\/vercel\.com\/bonanzai-projects\/dierenasiel-app\/([a-zA-Z0-9]+)$/;

function isLoginPage(html, deployment) {
  const root = html.match(/<html\b[^>]*>/i)?.[0];
  const id = root?.match(/\sdata-dpl-id="([^"]+)"/)?.[1];
  const form = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/i)?.[0] ?? "";
  return id === deployment &&
    /<title>Login \| Dierenasiel Ninove<\/title>/.test(html) &&
    /<input\b[^>]*\stype="email"/.test(form) &&
    /<input\b[^>]*\stype="password"/.test(form);
}

export async function checkProduction({
  sha, token, request = fetch, attempts = 25, intervalMs = 12_000,
}) {
  if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error("Ongeldige commit-SHA");
  const url = `https://api.github.com/repos/${repo}/commits/${sha}/statuses?per_page=100`;
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const get = (url, headers) => request(url, {
    headers, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8_000),
  });

  let reason;
  for (let i = 0; i < attempts; i++) {
    if (i > 0) await wait(intervalMs);
    try {
      const response = await get(url, headers);
      if (!response.ok) {
        reason = `GitHub HTTP ${response.status}`;
        continue;
      }
      // GitHub returns newest first. Never fall back to an older success.
      const status = (await response.json()).find((s) => s.context === "Vercel");
      const id = status?.target_url?.match(target)?.[1];
      if (!id || status.creator?.login !== "vercel[bot]" || status.state !== "success") {
        reason = "Geen bevestigde Vercel-publicatie voor deze commit";
        continue;
      }

      // Only contact the fixed public alias, without the GitHub credentials.
      const page = await get(login);
      if (page.status !== 200 || !/^text\/html\b/i.test(page.headers.get("content-type") ?? "")) {
        reason = `Ongeldig antwoord van /login (HTTP ${page.status})`;
        continue;
      }
      const deployment = `dpl_${id}`;
      if (isLoginPage(await page.text(), deployment)) return deployment;
      reason = "Aanmeldformulier of release-ID klopt niet";
    } catch {
      reason = "Netwerkfout, time-out of onleesbaar antwoord";
    }
  }
  throw new Error(`Productiecontrole mislukt na ${attempts} pogingen. ${reason}`);
}

if (import.meta.main) {
  const sha = process.env.GITHUB_SHA;
  const deployment = await checkProduction({ sha, token: process.env.GITHUB_TOKEN });
  console.log(`Productie OK | ${sha} | ${deployment} | ${login} | HTTP 200 | aanmeldformulier`);
}
