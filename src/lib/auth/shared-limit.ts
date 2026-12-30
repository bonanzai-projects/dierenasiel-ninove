import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

export type LoginAttempt = {
  attempts: number;
  sealed: string | null;
  factor_id: string | null;
};

// One row per existing account. Neon serializes concurrent attempts on the row.
export async function recordAttempt(userId: number) {
  const result = await db.execute(sql`
    INSERT INTO staff_login_security (user_id, attempts, until)
    VALUES (${userId}, 1, now() + interval '5 minutes')
    ON CONFLICT (user_id) DO UPDATE SET
      attempts = CASE WHEN staff_login_security.until <= now() THEN 1
        ELSE LEAST(13, staff_login_security.attempts + 1) END,
      until = CASE WHEN staff_login_security.until <= now() THEN now() + interval '5 minutes'
        ELSE staff_login_security.until END
    RETURNING attempts, sealed, factor_id
  `);
  return result.rows[0] as LoginAttempt | undefined;
}

// A successful code may be consumed only once across all instances.
export async function consumeStep(userId: number, factorId: string, step: number) {
  const result = await db.execute(sql`
    UPDATE staff_login_security SET last_step = ${step}
    WHERE user_id = ${userId} AND factor_id = ${factorId} AND last_step < ${step}
    RETURNING user_id
  `);
  return result.rows.length === 1;
}

export async function enroll(userId: number, sealed: string, step: number) {
  const id = crypto.randomUUID();
  const result = await db.execute(sql`
    UPDATE staff_login_security SET sealed = ${sealed}, factor_id = ${id}, last_step = ${step}
    WHERE user_id = ${userId} AND factor_id IS NULL
    RETURNING user_id
  `);
  return result.rows.length === 1 ? id : null;
}
