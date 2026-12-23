import { describe, expect, it } from "vitest";
import { bulkMedicalTreatmentSchema } from "./bulk-medical-treatments";

const valid = {
  animalIds: ["1", "2"],
  treatment: "ontworming",
  product: "Canicantel",
  date: "2026-12-23",
};

describe("bulkMedicalTreatmentSchema", () => {
  it("aanvaardt een geldige selectie", () => {
    const result = bulkMedicalTreatmentSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.animalIds).toEqual([1, 2]);
  });

  it("vereist minstens één dier", () => {
    const result = bulkMedicalTreatmentSchema.safeParse({ ...valid, animalIds: [] });
    expect(result.success).toBe(false);
  });

  it("gebruikt de bestaande productlijsten voor vaccinatie en ontworming", () => {
    expect(bulkMedicalTreatmentSchema.safeParse({ ...valid, treatment: "vaccinatie", product: "DHP" }).success).toBe(true);
    expect(bulkMedicalTreatmentSchema.safeParse({ ...valid, treatment: "vaccinatie", product: "Rabies" }).success).toBe(false);
    expect(bulkMedicalTreatmentSchema.safeParse({ ...valid, product: "Onbekend" }).success).toBe(false);
  });

  it("aanvaardt een vrij product voor vlooienbehandeling binnen de lengtegrens", () => {
    expect(bulkMedicalTreatmentSchema.safeParse({ ...valid, treatment: "vlooien", product: "Frontline spot-on" }).success).toBe(true);
    expect(bulkMedicalTreatmentSchema.safeParse({ ...valid, treatment: "vlooien", product: "" }).success).toBe(false);
  });

  it("weigert ongeldige datum en te veel dieren", () => {
    expect(bulkMedicalTreatmentSchema.safeParse({ ...valid, date: "23-12-2026" }).success).toBe(false);
    expect(bulkMedicalTreatmentSchema.safeParse({ ...valid, date: "2999-01-01" }).success).toBe(false);
    expect(bulkMedicalTreatmentSchema.safeParse({
      ...valid,
      animalIds: Array.from({ length: 101 }, (_, index) => String(index + 1)),
    }).success).toBe(false);
  });
});
