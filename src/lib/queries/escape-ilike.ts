/** PostgreSQL treats the backslash as the default LIKE escape character. */
export function escapeIlike(input: string): string {
  return input.replace(/[\\%_]/g, "\\$&");
}
