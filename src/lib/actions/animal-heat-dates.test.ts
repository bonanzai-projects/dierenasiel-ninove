import { beforeEach, expect, it, vi } from "vitest";
import { saveHeatDate } from "./animal-heat-dates";

const h = vi.hoisted(() => ({
  permission: vi.fn(), animal: vi.fn(), audit: vi.fn(), values: vi.fn(),
  returning: vi.fn(), update: vi.fn(), where: vi.fn(),
}));
vi.mock("@/lib/permissions", () => ({ requirePermission: h.permission }));
vi.mock("@/lib/queries/animals", () => ({ getAnimalById: h.animal }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ userId: 7 }) }));
vi.mock("@/lib/audit", () => ({ logAudit: h.audit }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/db", () => ({
  db: {
    insert: () => ({ values: h.values }),
    update: () => ({ set: h.update }),
  },
}));

function form(date = "2024-02-29", previous?: string) {
  const fd = new FormData();
  fd.set("animalId", "12");
  fd.set("date", date);
  if (previous) fd.set("previous", previous);
  return fd;
}

beforeEach(() => {
  vi.resetAllMocks();
  h.animal.mockResolvedValue({ id: 12, gender: "teef" });
  h.values.mockReturnValue({ onConflictDoNothing: () => ({ returning: h.returning }) });
  h.update.mockReturnValue({ where: h.where });
  h.where.mockReturnValue({ returning: h.returning });
  h.returning.mockResolvedValue([{ id: 1, animalId: 12, date: "2024-02-29" }]);
});

it.each(["teef", "poes", "vrouwelijk", "vrouwtje"])("registreert de dag bij %s", async (gender) => {
  h.animal.mockResolvedValue({ id: 12, gender });
  expect((await saveHeatDate(null, form())).success).toBe(true);
  expect(h.values).toHaveBeenCalledWith({ animalId: 12, date: "2024-02-29", recordedBy: 7 });
  expect(h.audit).toHaveBeenCalledOnce();
});

it("controleert het schrijfrecht vóór het ophalen", async () => {
  h.permission.mockResolvedValue({ success: false, error: "Geweigerd" });
  expect((await saveHeatDate(null, form())).success).toBe(false);
  expect(h.permission).toHaveBeenCalledWith("animal:write");
  expect(h.animal).not.toHaveBeenCalled();
});

it.each(["reu", "kater", "onbekend"])("weigert %s ook bij rechtstreeks aanroepen", async (gender) => {
  h.animal.mockResolvedValue({ id: 12, gender });
  expect((await saveHeatDate(null, form())).success).toBe(false);
  expect(h.values).not.toHaveBeenCalled();
});

it.each(["", "2025-02-29", "2999-01-01", "2024-03"])("weigert ongeldige datum %s", async (date) => {
  expect((await saveHeatDate(null, form(date))).success).toBe(false);
  expect(h.values).not.toHaveBeenCalled();
});

it("maakt geen tweede registratie op dezelfde dag", async () => {
  h.returning.mockResolvedValue([]);
  expect((await saveHeatDate(null, form())).success).toBe(false);
  expect(h.audit).not.toHaveBeenCalled();
});

it("corrigeert een bestaande datum zonder een rij toe te voegen", async () => {
  expect((await saveHeatDate(null, form("2024-02-29", "2024-02-28"))).success).toBe(true);
  expect(h.where).toHaveBeenCalledOnce();
  expect(h.values).not.toHaveBeenCalled();
  expect(h.audit).toHaveBeenCalledOnce();
});

it("overschrijft geen datum die intussen werd gewijzigd", async () => {
  h.returning.mockResolvedValue([]);
  expect((await saveHeatDate(null, form("2024-02-29", "2024-02-28"))).success).toBe(false);
  expect(h.audit).not.toHaveBeenCalled();
});
