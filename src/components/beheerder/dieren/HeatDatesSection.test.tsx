// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import HeatDatesSection from "./HeatDatesSection";

vi.mock("@/lib/actions/animal-heat-dates", () => ({ saveHeatDate: vi.fn() }));

it("toont de vaststellingen zonder bewerkknoppen bij leesrechten", () => {
  render(<HeatDatesSection animalId={1} dates={["2025-03-12"]} canWrite={false} />);
  expect(screen.getByText("12-03-2025")).toBeVisible();
  expect(screen.queryByRole("button")).toBeNull();
});

it("maakt de oorspronkelijke datum expliciet bij een correctie", () => {
  render(<HeatDatesSection animalId={1} dates={["2025-03-12"]} canWrite />);
  fireEvent.click(screen.getByRole("button", { name: /Corrigeer/ }));
  const field = screen.getByLabelText("Datum vaststelling") as HTMLInputElement;
  expect(field).toHaveValue("2025-03-12");
  expect(new FormData(field.form!).get("previous")).toBe("2025-03-12");
  fireEvent.click(screen.getByRole("button", { name: "Annuleren" }));
  expect(new FormData(screen.getByLabelText("Datum vaststelling").closest("form")!).has("previous")).toBe(false);
});
