import { EncryptJWT, jwtDecrypt } from "jose";
import { TOTP, Secret } from "otpauth";

function encryptionKey() {
  const key = process.env.NINOVE_MFA_KEY;
  if (!key || !/^[0-9a-f]{64}$/i.test(key)) throw new Error("Authenticator is niet geconfigureerd");
  return Buffer.from(key, "hex");
}

function seal(id: number, key: string, setup: boolean) {
  const jwt = new EncryptJWT({ key })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt().setSubject(String(id))
    .setAudience(setup ? "ninove:setup" : "ninove:totp");
  if (setup) jwt.setExpirationTime("5m");
  return jwt.encrypt(encryptionKey());
}

async function open(id: number, encrypted: string, setup: boolean) {
  if (!encrypted || encrypted.length > 1024) return null;
  try {
    const { payload } = await jwtDecrypt(encrypted, encryptionKey(), {
      keyManagementAlgorithms: ["dir"], contentEncryptionAlgorithms: ["A256GCM"],
      subject: String(id), audience: setup ? "ninove:setup" : "ninove:totp",
      requiredClaims: setup ? ["exp", "iat"] : ["iat"],
    });
    return typeof payload.key === "string" ? payload.key : null;
  } catch {
    return null;
  }
}

function counter(key: string | null, code: string) {
  if (!key || !/^[0-9]{6}$/.test(code)) return null;
  const totp = new TOTP({ secret: Secret.fromBase32(key), digits: 6, period: 30 });
  const timestamp = Date.now();
  const delta = totp.validate({ token: code, timestamp, window: 1 });
  return delta === null ? null : Math.floor(timestamp / 30000) + delta;
}

export async function startSetup(id: number) {
  const key = new Secret({ size: 20 }).base32;
  return { key, challenge: await seal(id, key, true) };
}

export async function finishSetup(id: number, challenge: string, code: string) {
  const key = await open(id, challenge, true);
  const step = counter(key, code);
  if (!key || step === null) return null;
  return { sealed: await seal(id, key, false), step };
}

export async function verifyCode(id: number, encrypted: string, code: string) {
  return counter(await open(id, encrypted, false), code);
}
