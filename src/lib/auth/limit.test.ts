import { expect, test } from "vitest";
import { limitLogin } from "./limit";

test("houdt accounts apart en laat na afloop opnieuw een poging toe", () => {
  for (let i = 0; i < 12; i++) expect(limitLogin("demo@example.com", 0)).toBe(true);
  expect(limitLogin(" DEMO@example.com ", 1)).toBe(false);
  expect(limitLogin("tester@example.com", 2)).toBe(true);
  expect(limitLogin("demo@example.com", 300001)).toBe(true);
});
