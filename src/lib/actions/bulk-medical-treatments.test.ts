import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  mockRequirePermission: vi.fn(),
  mockGetAnimalsInShelter: vi.fn(),
  mockGetSession: vi.fn(),
  mockInsert: vi.fn(),
  mockValues: vi.fn(),
  mockReturning: vi.fn(),
  mockLogAudit: vi.fn(),
  mockRevalidatePath: vi.fn(),
}));

vi.mock("@/lib/permissions", () => ({ requirePermission: h.mockRequirePermission }));
vi.mock("@/lib/queries/animals", () => ({ getAnimalsInShelter: h.mockGetAnimalsInShelter }));
vi.mock("@/lib/auth/session", () => ({ getSession: h.mockGetSession }));
vi.mock("@/lib/audit", () => ({ logAudit: h.mockLogAudit }));
vi.mock("next/cache", () => ({ revalidatePath: h.mockRevalidatePath }));
vi.mock("@/lib/db/schema", () => ({
  vaccinations: { id: Symbol("vaccinations.id") },
  dewormings: { id: Symbol("dewormings.id") },
}));
vi.mock("@/lib/db", () => ({
  db: { insert: h.mockInsert },
}));

import { createBulkMedicalTreatment } from "./bulk-medical-treatments";

function form(values: Record<string, string | string[]>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    for (const item of Array.isArray(value) ? value : [value]) data.append(key, item);
  }
  return data;
}

const dogs = [
  { id: 1, name: "Nova", species: "hond", isInShelter: true },
  { id: 2, name: "Pixel", species: "hond", isInShelter: true },
  { id: 3, name: "Miso", species: "kat", isInShelter: true },
];

describe("createBulkMedicalTreatment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.mockRequirePermission.mockResolvedValue(undefined);
    h.mockGetAnimalsInShelter.mockResolvedValue(dogs);
    h.mockGetSession.mockResolvedValue({ userId: 7, role: "dierenarts" });
    h.mockInsert.mockReturnValue({ values: h.mockValues });
    h.mockValues.mockReturnValue({ returning: h.mockReturning });
    h.mockReturning.mockResolvedValue([
      { id: 11, animalId: 1, category: "ontworming", type: "Canicantel", date: "2026-12-23" },
      { id: 12, animalId: 2, category: "ontworming", type: "Canicantel", date: "2026-12-23" },
    ]);
    h.mockLogAudit.mockResolvedValue(undefined);
  });

  it("weigert bulkregistratie zonder medische rechten", async () => {
    h.mockRequirePermission.mockResolvedValue({ success: false, error: "Onvoldoende rechten" });
    const result = await createBulkMedicalTreatment(null, form({
      treatment: "ontworming", product: "Canicantel", date: "2026-12-23", animalIds: ["1"],
    }));

    expect(h.mockRequirePermission).toHaveBeenCalledWith("medical:first_check");
    expect(result).toEqual({ success: false, error: "Onvoldoende rechten" });
    expect(h.mockInsert).not.toHaveBeenCalled();
  });

  it("registreert één ontworming per uniek geselecteerde hond", async () => {
    const result = await createBulkMedicalTreatment(null, form({
      treatment: "ontworming",
      product: "Canicantel",
      date: "2026-12-23",
      animalIds: ["1", "2", "2"],
    }));

    expect(result).toEqual({ success: true, data: { count: 2 } });
    expect(h.mockValues).toHaveBeenCalledWith([
      expect.objectContaining({ animalId: 1, category: "ontworming", type: "Canicantel", date: "2026-12-23" }),
      expect.objectContaining({ animalId: 2, category: "ontworming", type: "Canicantel", date: "2026-12-23" }),
    ]);
    expect(h.mockLogAudit).toHaveBeenCalledTimes(2);
  });

  it("bewaart bij vaccinatie het type en de uitvoerder op iedere fiche", async () => {
    h.mockReturning.mockResolvedValue([
      { id: 21, animalId: 1, type: "DHP", date: "2026-12-23", administeredBy: 7 },
      { id: 22, animalId: 2, type: "DHP", date: "2026-12-23", administeredBy: 7 },
    ]);

    const result = await createBulkMedicalTreatment(null, form({
      treatment: "vaccinatie", product: "DHP", date: "2026-12-23", animalIds: ["1", "2"],
    }));

    expect(result.success).toBe(true);
    expect(h.mockValues).toHaveBeenCalledWith([
      expect.objectContaining({ animalId: 1, type: "DHP", administeredBy: 7, givenByShelter: true }),
      expect.objectContaining({ animalId: 2, type: "DHP", administeredBy: 7, givenByShelter: true }),
    ]);
  });

  it("registreert een vlooienproduct op iedere geselecteerde fiche", async () => {
    h.mockReturning.mockResolvedValue([
      { id: 31, animalId: 1, category: "vlooien", type: "Frontline spot-on", date: "2026-12-23" },
      { id: 32, animalId: 2, category: "vlooien", type: "Frontline spot-on", date: "2026-12-23" },
    ]);

    const result = await createBulkMedicalTreatment(null, form({
      treatment: "vlooien",
      product: "Frontline spot-on",
      date: "2026-12-23",
      animalIds: ["1", "2"],
    }));

    expect(result).toEqual({ success: true, data: { count: 2 } });
    expect(h.mockValues).toHaveBeenCalledWith([
      expect.objectContaining({ animalId: 1, category: "vlooien", type: "Frontline spot-on" }),
      expect.objectContaining({ animalId: 2, category: "vlooien", type: "Frontline spot-on" }),
    ]);
  });

  it("weigert dieren die geen hond in het asiel zijn zodat niets gedeeltelijk wordt opgeslagen", async () => {
    const result = await createBulkMedicalTreatment(null, form({
      treatment: "vlooien", product: "Frontline", date: "2026-12-23", animalIds: ["1", "3"],
    }));

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain("niet beschikbaar");
    expect(h.mockInsert).not.toHaveBeenCalled();
  });

  it("valideert selectie, behandeling, product en datum vóór opslag", async () => {
    const missingSelection = await createBulkMedicalTreatment(null, form({
      treatment: "ontworming", product: "Canicantel", date: "2026-12-23",
    }));
    expect(missingSelection.success).toBe(false);
    if (!missingSelection.success) expect(missingSelection.fieldErrors?.animalIds).toBeDefined();

    const badProduct = await createBulkMedicalTreatment(null, form({
      treatment: "vaccinatie", product: "Onbekend", date: "2026-12-23", animalIds: ["1"],
    }));
    expect(badProduct.success).toBe(false);
    if (!badProduct.success) expect(badProduct.fieldErrors?.product).toBeDefined();

    const badDate = await createBulkMedicalTreatment(null, form({
      treatment: "vlooien", product: "Frontline", date: "23-12-2026", animalIds: ["1"],
    }));
    expect(badDate.success).toBe(false);
    if (!badDate.success) expect(badDate.fieldErrors?.date).toBeDefined();

    expect(h.mockInsert).not.toHaveBeenCalled();
  });

  it("ververst het medisch overzicht en de dierfiches na succes", async () => {
    await createBulkMedicalTreatment(null, form({
      treatment: "ontworming", product: "Canicantel", date: "2026-12-23", animalIds: ["1", "2"],
    }));

    expect(h.mockRevalidatePath).toHaveBeenCalledWith("/beheerder/medisch");
    expect(h.mockRevalidatePath).toHaveBeenCalledWith("/beheerder/dieren");
  });

  it("meldt een opslagfout zonder een geslaagd resultaat te verzinnen", async () => {
    h.mockReturning.mockRejectedValue(new Error("database down"));
    const result = await createBulkMedicalTreatment(null, form({
      treatment: "ontworming", product: "Canicantel", date: "2026-12-23", animalIds: ["1"],
    }));

    expect(result).toEqual({
      success: false,
      error: "De behandelingen konden niet worden opgeslagen. Probeer het later opnieuw.",
    });
  });
});
