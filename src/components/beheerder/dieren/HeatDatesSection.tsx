"use client";

import { useActionState, useState } from "react";
import { saveHeatDate } from "@/lib/actions/animal-heat-dates";
import { formatDateBE } from "@/lib/reports/animal-report-format";
import { todayInBrussels } from "@/lib/validations/animal-weights";
import type { ActionResult } from "@/types";

type Props = { animalId: number; dates: string[]; canWrite: boolean };

export default function HeatDatesSection({ animalId, dates, canWrite }: Props) {
  const [previous, setPrevious] = useState("");
  const [date, setDate] = useState("");
  const [state, action, pending] = useActionState(async (prev: ActionResult | null, form: FormData) => {
    const result = await saveHeatDate(prev, form);
    if (result.success) edit("");
    return result;
  }, null);

  function edit(value: string) {
    setPrevious(value);
    setDate(value);
  }

  return (
    <div className="space-y-3 text-sm">
      <p className="text-gray-600">De geregistreerde datums komen op het etiket voor het adoptieboekje.</p>
      {dates.length > 0 && (
        <ul className="divide-y divide-gray-100">
          {dates.map((day) => (
            <li key={day} className="flex items-center justify-between gap-2 py-1">
              <time dateTime={day}>{formatDateBE(day)}</time>
              {canWrite && (
                <button type="button" disabled={pending} onClick={() => edit(day)}
                  aria-label={`Corrigeer ${formatDateBE(day)}`} className="text-emerald-800 underline">
                  Corrigeer
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canWrite && (
        <form action={action} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="animalId" value={animalId} />
          {previous && <input type="hidden" name="previous" value={previous} />}
          <label className="text-xs font-medium text-gray-700">
            Datum vaststelling
            <input type="date" name="date" required max={todayInBrussels()} value={date}
              onChange={(e) => setDate(e.target.value)} disabled={pending}
              className="mt-1 block rounded-md border border-gray-300 px-3 py-2 text-sm" />
          </label>
          <button type="submit" disabled={pending}
            className="rounded-md bg-[#1b4332] px-4 py-2 text-white disabled:opacity-50">
            {previous ? "Correctie opslaan" : "Datum toevoegen"}
          </button>
          {previous && <button type="button" disabled={pending} onClick={() => edit("")}
            className="py-2 text-gray-700">Annuleren</button>}
        </form>
      )}
      {state?.success && <p role="status" className="text-emerald-800">{state.message}</p>}
      {state && !state.success && <p role="alert" className="text-red-700">{state.error}</p>}
    </div>
  );
}
