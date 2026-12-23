import { z } from "zod";
import { DEWORMING_TYPES } from "./dewormings";
import { VACCINATION_TYPES } from "./vaccinations";
import { todayInBrussels } from "./animal-weights";

export const BULK_MEDICAL_TREATMENTS = ["vaccinatie", "ontworming", "vlooien"] as const;
export type BulkMedicalTreatment = (typeof BULK_MEDICAL_TREATMENTS)[number];

export const BULK_MEDICAL_TREATMENT_LABELS: Record<BulkMedicalTreatment, string> = {
  vaccinatie: "Vaccinatie",
  ontworming: "Ontworming",
  vlooien: "Vlooienbehandeling",
};

export const bulkMedicalTreatmentSchema = z
  .object({
    animalIds: z
      .array(z.coerce.number().int().positive("Ongeldig dier-ID"))
      .min(1, "Selecteer minstens één hond")
      .max(100, "Selecteer maximaal 100 honden tegelijk"),
    treatment: z.enum(BULK_MEDICAL_TREATMENTS, { message: "Kies een behandeling" }),
    product: z.string().trim().min(1, "Product is verplicht").max(50, "Product mag max. 50 tekens zijn"),
    date: z
      .string()
      .min(1, "Datum is verplicht")
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Ongeldig datumformaat")
      .refine((date) => date <= todayInBrussels(), "De datum kan niet in de toekomst liggen"),
    notes: z.string().trim().max(2000, "Opmerkingen mogen max. 2000 tekens zijn").optional(),
  })
  .superRefine((data, ctx) => {
    const allowed =
      data.treatment === "vaccinatie"
        ? (VACCINATION_TYPES as readonly string[])
        : data.treatment === "ontworming"
          ? (DEWORMING_TYPES as readonly string[])
          : null;

    if (allowed && !allowed.includes(data.product)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: data.treatment === "vaccinatie" ? "Ongeldig vaccinatietype" : "Ongeldig ontwormingsproduct",
        path: ["product"],
      });
    }
  });

export type BulkMedicalTreatmentInput = z.infer<typeof bulkMedicalTreatmentSchema>;
