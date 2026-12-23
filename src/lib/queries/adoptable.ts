import { sql } from "drizzle-orm";
import { animals } from "@/lib/db/schema";

/** Filter vóór paginering. Bij oudere fiches kan een status of uitstroomreden ontbreken. */
export function notAdopted() {
  return sql`${animals.status} IS DISTINCT FROM 'geadopteerd' AND ${animals.outtakeReason} IS DISTINCT FROM 'adoptie'`;
}
