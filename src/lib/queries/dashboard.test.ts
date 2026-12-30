import { describe, it, expect, vi, beforeEach } from "vitest";

// Hoisted mocks for Drizzle chaining
const { mockResults } = vi.hoisted(() => {
  const mockResults: unknown[][] = [];
  return { mockResults };
});

// Mock db with chainable select
vi.mock("@/lib/db", () => {
  let callIndex = 0;

  const createChain = () => {
    const chain: Record<string, unknown> = {};
    let resolved = false;
    const resolve = () => {
      if (resolved) return Promise.resolve(mockResults[callIndex - 1] ?? []);
      resolved = true;
      const result = mockResults[callIndex] ?? [];
      callIndex++;
      return Promise.resolve(result);
    };
    // Each method returns chain; await triggers `.then` which resolves once.
    chain.from = vi.fn().mockReturnValue(chain);
    chain.leftJoin = vi.fn().mockReturnValue(chain);
    chain.where = vi.fn().mockReturnValue(chain);
    chain.groupBy = vi.fn().mockReturnValue(chain);
    chain.orderBy = vi.fn().mockReturnValue(chain);
    chain.limit = vi.fn().mockReturnValue(chain);
    chain.then = vi.fn().mockImplementation((fn: (v: unknown) => unknown) => resolve().then(fn));
    return chain;
  };

  return {
    db: {
      select: vi.fn().mockImplementation(() => {
        return createChain();
      }),
      // Reset call index between tests
      _resetIndex: () => { callIndex = 0; },
    },
  };
});

vi.mock("@/lib/db/schema", () => ({
  animals: { species: "species", status: "status", adoptedDate: "adopted_date", id: "id", name: "name", isAvailableForAdoption: "is_available_for_adoption" },
  contactSubmissions: { isRead: "is_read" },
  users: { isActive: "is_active" },
  adoptionCandidates: {
    id: "id",
    animalId: "animal_id",
    requestedAnimalName: "requested_animal_name",
    species: "species",
    status: "status",
    createdAt: "created_at",
    anonymisedAt: "anonymised_at",
  },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => args),
  sql: (() => {
    const fn = (strings: TemplateStringsArray) => strings.join("?");
    fn.raw = vi.fn();
    return fn;
  })(),
  desc: vi.fn((col: unknown) => col),
  asc: vi.fn((col: unknown) => col),
  isNotNull: vi.fn((col: unknown) => col),
  isNull: vi.fn((col: unknown) => col),
  and: vi.fn((...args: unknown[]) => args),
  or: vi.fn((...args: unknown[]) => args),
  ne: vi.fn((...args: unknown[]) => args),
  gte: vi.fn((...args: unknown[]) => args),
  count: vi.fn(),
}));

import { getDashboardStats } from "./dashboard";
import { db } from "@/lib/db";

describe("getDashboardStats", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockResults.length = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (db as any)._resetIndex();
  });

  it("returns correct DashboardStats structure", async () => {
    // Setup mock results for 7 parallel queries
    mockResults.push(
      [{ species: "hond", count: 10 }, { species: "kat", count: 5 }], // animalsBySpecies
      [{ status: "beschikbaar", count: 8 }], // animalsByStatus
      [{ id: 1, name: "Rex", species: "hond", adoptedDate: "2026-01-15" }], // recentAdoptions
      [{ count: 3 }], // unreadMessages
      [{ count: 2 }], // activeUsers
      [{ count: 15 }], // totalAnimals
      [], // recentAdoptionRequests
    );

    const stats = await getDashboardStats();

    expect(stats).toHaveProperty("animalsBySpecies");
    expect(stats).toHaveProperty("animalsByStatus");
    expect(stats).toHaveProperty("recentAdoptions");
    expect(stats).toHaveProperty("unreadMessages");
    expect(stats).toHaveProperty("activeUsers");
    expect(stats).toHaveProperty("totalAnimals");
    expect(stats).toHaveProperty("recentAdoptionRequests");
  });

  it("counts animals per species correctly", async () => {
    mockResults.push(
      [{ species: "hond", count: 10 }, { species: "kat", count: 5 }, { species: "konijn", count: 2 }],
      [{ status: "beschikbaar", count: 17 }],
      [],
      [{ count: 0 }],
      [{ count: 1 }],
      [{ count: 17 }],
      [],
    );

    const stats = await getDashboardStats();

    expect(stats.animalsBySpecies).toEqual([
      { species: "hond", count: 10 },
      { species: "kat", count: 5 },
      { species: "konijn", count: 2 },
    ]);
  });

  it("counts animals per status correctly", async () => {
    mockResults.push(
      [{ species: "hond", count: 5 }],
      [{ status: "beschikbaar", count: 3 }, { status: "in_behandeling", count: 2 }],
      [],
      [{ count: 0 }],
      [{ count: 1 }],
      [{ count: 5 }],
      [],
    );

    const stats = await getDashboardStats();

    expect(stats.animalsByStatus).toEqual([
      { status: "beschikbaar", count: 3 },
      { status: "in_behandeling", count: 2 },
    ]);
  });

  it("returns recent adoptions sorted by date desc, max 5", async () => {
    const adoptions = [
      { id: 3, name: "Luna", species: "kat", adoptedDate: "2026-02-20" },
      { id: 1, name: "Rex", species: "hond", adoptedDate: "2026-02-15" },
    ];
    mockResults.push(
      [{ species: "hond", count: 2 }],
      [{ status: "geadopteerd", count: 2 }],
      adoptions,
      [{ count: 0 }],
      [{ count: 1 }],
      [{ count: 2 }],
      [],
    );

    const stats = await getDashboardStats();

    expect(stats.recentAdoptions).toEqual(adoptions);
    expect(stats.recentAdoptions.length).toBeLessThanOrEqual(5);
  });

  it("returns zeros and empty arrays for empty database (AC5)", async () => {
    mockResults.push(
      [], // no animals by species
      [], // no animals by status
      [], // no adoptions
      [{ count: 0 }], // no unread messages
      [{ count: 0 }], // no active users
      [{ count: 0 }], // no total animals
      [], // no adoption requests
    );

    const stats = await getDashboardStats();

    expect(stats.animalsBySpecies).toEqual([]);
    expect(stats.animalsByStatus).toEqual([]);
    expect(stats.recentAdoptions).toEqual([]);
    expect(stats.unreadMessages).toBe(0);
    expect(stats.activeUsers).toBe(0);
    expect(stats.totalAnimals).toBe(0);
    expect(stats.recentAdoptionRequests).toEqual([]);
  });

  it("counts unread messages correctly", async () => {
    mockResults.push(
      [],
      [],
      [],
      [{ count: 7 }],
      [{ count: 3 }],
      [{ count: 0 }],
      [],
    );

    const stats = await getDashboardStats();

    expect(stats.unreadMessages).toBe(7);
    expect(stats.activeUsers).toBe(3);
  });

  it("includes animals adopted via uitstroom-registratie flow (adoptedDate set by registerOuttake)", async () => {
    // Simuleert een dier geadopteerd via registerOuttake(id, "adoptie", "2026-04-15")
    // waarbij adoptedDate nu correct wordt gezet op gelijke waarde als outtakeDate.
    const uitstroomAdoption = {
      id: 42,
      name: "Bello",
      species: "hond",
      adoptedDate: "2026-04-15",
    };
    mockResults.push(
      [{ species: "hond", count: 1 }],
      [{ status: "geadopteerd", count: 1 }],
      [uitstroomAdoption],
      [{ count: 0 }],
      [{ count: 1 }],
      [{ count: 1 }],
      [],
    );

    const stats = await getDashboardStats();

    expect(stats.recentAdoptions).toContainEqual(uitstroomAdoption);
    expect(stats.recentAdoptions[0].adoptedDate).toBe("2026-04-15");
  });

  it("Story 10.5: animalsByStatus ondersteunt de niet_ter_adoptie bucket", async () => {
    // De DB-query past SQL CASE-WHEN toe zodat beschikbaar+isAvailable=false
    // als aparte bucket "niet_ter_adoptie" wordt teruggegeven. We simuleren die
    // output en verifiëren dat stats deze bucket doorlaat naar StatusOverview.
    mockResults.push(
      [{ species: "hond", count: 10 }], // animalsBySpecies
      [
        { status: "beschikbaar", count: 5 },
        { status: "niet_ter_adoptie", count: 2 },
        { status: "geadopteerd", count: 3 },
      ],
      [],
      [{ count: 0 }],
      [{ count: 0 }],
      [{ count: 10 }],
      [],
    );

    const stats = await getDashboardStats();

    expect(stats.animalsByStatus).toContainEqual({ status: "beschikbaar", count: 5 });
    expect(stats.animalsByStatus).toContainEqual({ status: "niet_ter_adoptie", count: 2 });
    expect(stats.animalsByStatus).toContainEqual({ status: "geadopteerd", count: 3 });
    // AC5: totaal blijft kloppen (5+2+3 = 10 matchtmet totalAnimals)
    const statusSum = stats.animalsByStatus.reduce((s, b) => s + b.count, 0);
    expect(statusSum).toBe(stats.totalAnimals);
  });

  it("Story 10.16: returns recentAdoptionRequests grouped per animal", async () => {
    // Mock dashboard query 7 = SQL aggregatie van adoption_candidates
    // grouped by animalId (en requestedAnimalName voor null-rijen).
    const requests = [
      { animalId: 5, animalName: "Rex", species: "hond", count: 3 },
      { animalId: 7, animalName: "Luna", species: "kat", count: 1 },
      { animalId: null, animalName: "Vrije naam Bobby", species: "hond", count: 2 },
    ];
    mockResults.push(
      [{ species: "hond", count: 5 }],
      [{ status: "beschikbaar", count: 3 }],
      [],
      [{ count: 0 }],
      [{ count: 1 }],
      [{ count: 5 }],
      requests,
    );

    const stats = await getDashboardStats();

    expect(stats.recentAdoptionRequests).toEqual(requests);
    expect(stats.recentAdoptionRequests.length).toBeLessThanOrEqual(5);
  });

  it("returns empty stats when database query fails (graceful fallback)", async () => {
    // Make the first query reject — Promise.all will reject
    mockResults.length = 0;
    // Override select to throw
    vi.mocked(db.select).mockImplementationOnce(() => {
      throw new Error("Connection refused");
    });

    const stats = await getDashboardStats();

    expect(stats.animalsBySpecies).toEqual([]);
    expect(stats.animalsByStatus).toEqual([]);
    expect(stats.recentAdoptions).toEqual([]);
    expect(stats.unreadMessages).toBe(0);
    expect(stats.activeUsers).toBe(0);
    expect(stats.totalAnimals).toBe(0);
  });
});
