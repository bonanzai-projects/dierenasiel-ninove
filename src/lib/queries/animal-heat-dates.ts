import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { animalHeatDates } from "@/lib/db/schema";

export async function getHeatDates(animalId: number): Promise<string[]> {
  const rows = await db.select({ date: animalHeatDates.date })
    .from(animalHeatDates)
    .where(eq(animalHeatDates.animalId, animalId))
    .orderBy(asc(animalHeatDates.date));
  return rows.map((row) => row.date);
}
