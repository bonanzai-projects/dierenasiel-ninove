// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/actions/bulk-medical-treatments", () => ({
  createBulkMedicalTreatment: vi.fn(),
}));

import BulkMedicalTreatmentForm from "./BulkMedicalTreatmentForm";

const dogs = [
  { id: 1, name: "Nova", identificationNr: "FICTIEF-001" },
  { id: 2, name: "Pixel", identificationNr: null },
];

describe("BulkMedicalTreatmentForm", () => {
  it("laat meerdere honden selecteren en toont het aantal fiches", () => {
    render(<BulkMedicalTreatmentForm dogs={dogs} today="2026-12-23" />);

    const submit = screen.getByRole("button", { name: /Registreren op 0 fiches/ });
    expect(submit).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Alles aanvinken" }));
    expect(screen.getByRole("checkbox", { name: /Nova/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Pixel/ })).toBeChecked();
    expect(screen.getByRole("button", { name: /Registreren op 2 fiches/ })).toBeEnabled();
  });

  it("wisselt tussen de bestaande productlijsten en vrije tekst voor vlooien", () => {
    render(<BulkMedicalTreatmentForm dogs={dogs} today="2026-12-23" />);

    expect(screen.getByRole("option", { name: "Canicantel" })).toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: /Behandeling/ }), {
      target: { value: "vaccinatie" },
    });
    expect(screen.getByRole("option", { name: "DHP" })).toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: /Behandeling/ }), {
      target: { value: "vlooien" },
    });
    expect(screen.getByRole("textbox", { name: /Product/ })).toHaveAttribute(
      "placeholder",
      "bv. Frontline spot-on",
    );
  });

  it("begrensd de registratiedatum op de Belgische dag", () => {
    render(<BulkMedicalTreatmentForm dogs={dogs} today="2026-12-23" />);
    expect(screen.getByLabelText(/Registratiedatum/)).toHaveAttribute("max", "2026-12-23");
  });
});
