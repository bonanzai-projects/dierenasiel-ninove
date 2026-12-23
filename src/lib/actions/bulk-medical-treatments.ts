"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { dewormings, vaccinations } from "@/lib/db/schema";
import { logAudit } from "@/lib/audit";
import { getSession } from "@/lib/auth/session";
import { requirePermission } from "@/lib/permissions";
import { getAnimalsInShelter } from "@/lib/queries/animals";
import { bulkMedicalTreatmentSchema } from "@/lib/validations/bulk-medical-treatments";
import type { ActionResult } from "@/types";

type BulkMedicalTreatmentResult = { count: number };

export async function createBulkMedicalTreatment(
  _prevState: ActionResult<BulkMedicalTreatmentResult> | null,
  formData: FormData,
): Promise<ActionResult<BulkMedicalTreatmentResult>> {
  const permCheck = await requirePermission("medical:first_check");
  if (permCheck && !permCheck.success) {
    return { success: false, error: permCheck.error };
  }

  const parsed = bulkMedicalTreatmentSchema.safeParse({
    animalIds: formData.getAll("animalIds"),
    treatment: formData.get("treatment"),
    product: formData.get("product"),
    date: formData.get("date"),
    notes: (formData.get("notes") as string) || undefined,
  });
  if (!parsed.success) {
    return { success: false, fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const animalIds = [...new Set(parsed.data.animalIds)];
  const availableDogs = (await getAnimalsInShelter()).filter((animal) => animal.species === "hond");
  const availableIds = new Set(availableDogs.map((animal) => animal.id));
  if (animalIds.some((id) => !availableIds.has(id))) {
    return {
      success: false,
      error: "Minstens één geselecteerde hond is niet beschikbaar in het asiel. Vernieuw de pagina en probeer opnieuw.",
    };
  }

  const notes = parsed.data.notes || null;

  try {
    let records: Array<Record<string, unknown>>;
    let auditAction: string;
    let auditEntity: string;

    if (parsed.data.treatment === "vaccinatie") {
      const session = await getSession();
      records = await db
        .insert(vaccinations)
        .values(
          animalIds.map((animalId) => ({
            animalId,
            type: parsed.data.product as "DHP" | "Kennelhoest" | "L4",
            date: parsed.data.date,
            nextDueDate: null,
            givenByShelter: true,
            administeredBy: session?.userId ?? null,
            notes,
          })),
        )
        .returning();
      auditAction = "create_vaccination";
      auditEntity = "vaccination";
    } else {
      const category = parsed.data.treatment === "vlooien" ? "vlooien" : "ontworming";
      records = await db
        .insert(dewormings)
        .values(
          animalIds.map((animalId) => ({
            animalId,
            category,
            type: parsed.data.product,
            date: parsed.data.date,
            notes,
          })),
        )
        .returning();
      auditAction = "create_deworming";
      auditEntity = "deworming";
    }

    await Promise.all(
      records.map((record) =>
        logAudit(auditAction, auditEntity, record.id as number, null, record),
      ),
    );

    revalidatePath("/beheerder/medisch");
    revalidatePath("/beheerder/dieren");
    return { success: true, data: { count: records.length } };
  } catch {
    return {
      success: false,
      error: "De behandelingen konden niet worden opgeslagen. Probeer het later opnieuw.",
    };
  }
}
