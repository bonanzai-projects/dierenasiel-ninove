import { describe, it, expect, vi, afterEach } from "vitest";
import { TOTP, Secret } from "otpauth";
import { startSetup, verifyCode, finishSetup } from "./second-factor";

afterEach(() => vi.unstubAllEnvs());
describe("authenticator", () => {
  it("binds setup to the authenticated user and verifies the code", async () => {
    vi.stubEnv("NINOVE_MFA_KEY", "a".repeat(64));
    const { key, challenge } = await startSetup(15);
    const code = new TOTP({ secret: Secret.fromBase32(key) }).generate();
    expect(await finishSetup(16, challenge, code)).toBeNull();
    expect(await finishSetup(15, challenge, "abc")).toBeNull();
    const enrolled = await finishSetup(15, challenge, code);
    expect(enrolled).not.toBeNull();
    expect(enrolled!.sealed).not.toContain(key);
    expect(await verifyCode(15, enrolled!.sealed, code)).toBe(enrolled!.step);
    expect(await verifyCode(16, enrolled!.sealed, code)).toBeNull();
    expect(await verifyCode(15, challenge, code)).toBeNull();
    expect(await verifyCode(15, enrolled!.sealed + "x", code)).toBeNull();
  });
  it("refuses enrollment without a configured key", async () => {
    vi.stubEnv("NINOVE_MFA_KEY", "");
    await expect(startSetup(15)).rejects.toThrow();
  });
});
