export function sessionSecret(): Uint8Array {
  const value = process.env.JWT_SECRET;
  if (!value || value.trim().length < 32) throw new Error("JWT_SECRET ontbreekt of is te kort");
  return new TextEncoder().encode(value);
}
