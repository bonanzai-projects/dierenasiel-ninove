import { createHash } from "node:crypto";

// Local backstop per process. The database also limits existing accounts across instances.
const attempts = new Map<string, { count: number; until: number }>();
export function limitLogin(email: string, now = Date.now()) {
  const key = createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
  let value = attempts.get(key);
  if (!value || value.until <= now) {
    if (attempts.size >= 4096) attempts.delete(attempts.keys().next().value!);
    value = { count: 0, until: now + 5 * 60_000 };
    attempts.set(key, value);
  }
  return ++value.count <= 12;
}
