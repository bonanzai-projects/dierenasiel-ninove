// @vitest-environment jsdom
import { act, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import GdprPersonDetail from "./GdprPersonDetail";

const load = vi.hoisted(() => vi.fn());
vi.mock("@/app/(beheerder)/beheerder/gdpr/actions", () => ({
  getCandidateDetailAction: load,
  getWalkerDetailAction: load,
}));

function view(id: number) {
  const person = { type: "candidate" as const, id, firstName: "", lastName: "", email: "", anonymisedAt: null };
  return <GdprPersonDetail person={person} onClose={vi.fn()} onAnonymised={vi.fn()} />;
}

it("toont nooit de late reactie van een eerder geselecteerde persoon", async () => {
  let finish!: (data: { firstName: string }) => void;
  load.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }))
    .mockResolvedValueOnce({ firstName: "Tweede" });
  const { rerender } = render(view(1));
  rerender(view(2));
  await screen.findByText("Tweede");
  await act(async () => { finish({ firstName: "Eerste" }); });
  expect(screen.queryByText("Eerste")).toBeNull();
  expect(screen.getByText("Tweede")).toBeTruthy();
});
