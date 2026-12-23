type AdoptionState = { status: string | null; outtakeReason: string | null };

export function isAdopted(animal: AdoptionState) {
  return animal.status === "geadopteerd" || animal.outtakeReason === "adoptie";
}

/** Oude fiches kunnen nog een vinkje hebben. Laat de historische gegevens intact. */
export function withCurrentAvailability<T extends AdoptionState & { isAvailableForAdoption: boolean | null }>(animal: T): T {
  return animal.isAvailableForAdoption && isAdopted(animal)
    ? { ...animal, isAvailableForAdoption: false }
    : animal;
}
