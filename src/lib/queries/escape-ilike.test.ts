import { expect, it } from "vitest";
import { escapeIlike } from "./escape-ilike";

it("zoekt letterlijk op backslashes en beide ILIKE-jokertekens", () => {
  expect(escapeIlike("a\\b_50%")).toBe("a\\\\b\\_50\\%");
  expect(escapeIlike("Kat")).toBe("Kat");
});
