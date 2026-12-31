// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import AdoptionPhotoUpload from "./AdoptionPhotoUpload";

it("reserveert ruimte voor de oorspronkelijke foto en houdt video apart", () => {
  const files = [
    { name: "test.gif", url: "https://example.invalid/test.gif" },
    { name: "test.mp4", url: "https://example.invalid/test.mp4" },
  ];
  const { container } = render(<AdoptionPhotoUpload files={files} onChange={vi.fn()} />);
  const image = screen.getByRole("img", { name: "test.gif" });
  expect(image.getAttribute("src")).toBe(files[0].url);
  expect(image.getAttribute("srcset")).toBeNull();
  expect(Number(image.getAttribute("height"))).toBeGreaterThan(0);
  expect(container.querySelector("video")?.getAttribute("src")).toBe(files[1].url);
});
