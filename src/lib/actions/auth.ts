"use server";

import { recordAttempt, consumeStep, enroll } from "@/lib/auth/shared-limit";
import { startSetup, finishSetup, verifyCode } from "@/lib/auth/second-factor";
import { BACKOFFICE_ROLES } from "@/lib/constants";
import { limitLogin } from "@/lib/auth/limit";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { loginSchema } from "@/lib/validations/auth";
import {
  createSession,
  setSessionCookie,
  setGuestCookie,
  clearSessionCookies,
} from "@/lib/auth/session";

export async function loginAsGuest() {
  await setGuestCookie();
}

export async function loginWithCredentials(email: string, password: string,
  second?: { code?: string; setup?: boolean; challenge?: string }
) {
  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ongeldige invoer" };
  }

  if (!limitLogin(parsed.data.email)) return { error: "Probeer het over enkele minuten opnieuw." };

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, parsed.data.email.toLowerCase().trim()))
    .limit(1);

  if (!user) {
    return { error: "Ongeldig e-mailadres of wachtwoord." };
  }

  const attempt = await recordAttempt(user.id);
  if (!attempt || attempt.attempts > 12) return { error: "Probeer het over enkele minuten opnieuw." };
  if (!user.isActive) {
    return { error: "Dit account is niet actief." };
  }

  const validPassword = await verifyPassword(password, user.passwordHash);
  if (!validPassword) {
    return { error: "Ongeldig e-mailadres of wachtwoord." };
  }

  const code = typeof second?.code === "string" ? second.code.trim() : "";
  const failure = { error: "Gebruik een nieuwe geldige code van je authenticator." };
  let factorId = attempt.factor_id;
  if (factorId || attempt.sealed) {
    if (!factorId || !attempt.sealed) return failure;
    if (!code) return { error: "Vul de zescijferige code van je authenticator in.", needsCode: true };
    const step = await verifyCode(user.id, attempt.sealed, code);
    if (step === null || !(await consumeStep(user.id, factorId, step))) return { ...failure, needsCode: true };
  } else if (second?.setup || second?.challenge) {
    if (!BACKOFFICE_ROLES.some((role) => role === user.role)) return { error: "Alleen voor medewerkers." };
    if (!second.challenge) return { setup: await startSetup(user.id) };
    const confirmed = await finishSetup(user.id, second.challenge, code);
    if (!confirmed) return { ...failure, needsCode: true };
    factorId = await enroll(user.id, confirmed.sealed, confirmed.step);
    if (!factorId) return failure;
  }

  const token = await createSession({
    ...(factorId ? { factorId } : {}),
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });

  await setSessionCookie(token);

  // Update last login
  await db
    .update(users)
    .set({ lastLoginAt: new Date() })
    .where(eq(users.id, user.id));

  return { role: user.role };
}

export async function logout() {
  await clearSessionCookies();
}
