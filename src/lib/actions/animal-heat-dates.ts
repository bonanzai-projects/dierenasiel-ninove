"use server";

import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { animalHeatDates } from "@/lib/db/schema";
import { getAnimalById } from "@/lib/queries/animals";
import { genderToMV } from "@/lib/animals/owner-return";
import { todayInBrussels } from "@/lib/validations/animal-weights";
import { getSession } from "@/lib/auth/session";
import { requirePermission } from "@/lib/permissions";
import { logAudit } from "@/lib/audit";
import type { ActionResult } from "@/types";

const input = z.object({
  animalId: z.coerce.number().int().positive(),
  date: z.iso.date().refine((value) => value <= todayInBrussels()),
  previous: z.iso.date().nullable(),
});

export async function saveHeatDate(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const denied = await requirePermission("animal:write");
  if (denied && !denied.success) return denied;
  const parsed = input.safeParse({
    animalId: form.get("animalId"), date: form.get("date"), previous: form.get("previous"),
  });
  if (!parsed.success) return { success: false, error: "Kies een geldige datum tot en met vandaag." };
  const { animalId, date, previous } = parsed.data;
  const animal = await getAnimalById(animalId);
  if (!animal || genderToMV(animal.gender) !== "V") {
    return { success: false, error: "Kies een vrouwelijk dier." };
  }
  const session = await getSession();
  if (!session) return { success: false, error: "Meld je opnieuw aan." };
  try {
    const [saved] = previous
      ? await db.update(animalHeatDates).set({ date })
          .where(and(eq(animalHeatDates.animalId, animalId), eq(animalHeatDates.date, previous)))
          .returning()
      : await db.insert(animalHeatDates).values({ animalId, date, recordedBy: session.userId })
          .onConflictDoNothing().returning();
    if (!saved) {
      return { success: false, error: previous ? "De datum is al gewijzigd. Vernieuw de fiche." : "Die datum staat al op de fiche." };
    }
    await logAudit(previous ? "correct_heat_date" : "record_heat_date", "animal_heat_date",
      saved.id, previous ? { animalId, date: previous } : null, saved);
    revalidatePath(`/beheerder/dieren/${animalId}`);
    return { success: true, data: undefined, message: "Datum opgeslagen." };
  } catch {
    return { success: false, error: "Opslaan mislukt. Controleer of de datum al op de fiche staat." };
  }
}
