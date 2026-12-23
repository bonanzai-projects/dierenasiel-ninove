"use client";

import { useActionState, useMemo, useState } from "react";
import { createBulkMedicalTreatment } from "@/lib/actions/bulk-medical-treatments";
import {
  BULK_MEDICAL_TREATMENTS,
  BULK_MEDICAL_TREATMENT_LABELS,
  type BulkMedicalTreatment,
} from "@/lib/validations/bulk-medical-treatments";
import { DEWORMING_TYPES } from "@/lib/validations/dewormings";
import { VACCINATION_TYPES } from "@/lib/validations/vaccinations";

type DogOption = {
  id: number;
  name: string;
  identificationNr: string | null;
};

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p role="alert" className="mt-1 text-sm text-red-600">{errors[0]}</p>;
}

export default function BulkMedicalTreatmentForm({
  dogs,
  today,
}: {
  dogs: DogOption[];
  today: string;
}) {
  const [treatment, setTreatment] = useState<BulkMedicalTreatment>("ontworming");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [state, formAction, isPending] = useActionState(createBulkMedicalTreatment, null);
  const fieldErrors = state && !state.success ? state.fieldErrors : undefined;
  const globalError = state && !state.success ? state.error : undefined;

  const productOptions = useMemo(() => {
    if (treatment === "vaccinatie") return [...VACCINATION_TYPES];
    if (treatment === "ontworming") return [...DEWORMING_TYPES];
    return null;
  }, [treatment]);

  function toggleDog(id: number) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  }

  const allSelected = dogs.length > 0 && selectedIds.length === dogs.length;

  return (
    <section className="mt-6 rounded-xl border border-emerald-100 bg-white p-5 shadow-sm">
      <h2 className="font-heading text-lg font-semibold text-[#1b4332]">
        Behandeling bij meerdere honden
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        Kies de behandeling en vink alle honden aan die ze op dezelfde datum kregen.
        Elke keuze wordt afzonderlijk op de medische fiche bewaard.
      </p>

      <form action={formAction} className="mt-5 space-y-5">
        {state?.success && (
          <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
            {state.data.count} {state.data.count === 1 ? "fiche is" : "fiches zijn"} bijgewerkt.
          </p>
        )}
        {globalError && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">
            {globalError}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="bulk-treatment" className="block text-sm font-medium text-gray-700">
              Behandeling <span className="text-red-500">*</span>
            </label>
            <select
              id="bulk-treatment"
              name="treatment"
              value={treatment}
              onChange={(event) => setTreatment(event.target.value as BulkMedicalTreatment)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-emerald-500"
            >
              {BULK_MEDICAL_TREATMENTS.map((value) => (
                <option key={value} value={value}>{BULK_MEDICAL_TREATMENT_LABELS[value]}</option>
              ))}
            </select>
            <FieldError errors={fieldErrors?.treatment} />
          </div>

          <div>
            <label htmlFor="bulk-product" className="block text-sm font-medium text-gray-700">
              Product <span className="text-red-500">*</span>
            </label>
            {productOptions ? (
              <select
                key={treatment}
                id="bulk-product"
                name="product"
                required
                defaultValue=""
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-emerald-500"
              >
                <option value="" disabled>Kies product...</option>
                {productOptions.map((product) => <option key={product} value={product}>{product}</option>)}
              </select>
            ) : (
              <input
                key={treatment}
                id="bulk-product"
                name="product"
                type="text"
                required
                maxLength={50}
                placeholder="bv. Frontline spot-on"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-emerald-500"
              />
            )}
            <FieldError errors={fieldErrors?.product} />
          </div>

          <div>
            <label htmlFor="bulk-date" className="block text-sm font-medium text-gray-700">
              Registratiedatum <span className="text-red-500">*</span>
            </label>
            <input
              id="bulk-date"
              name="date"
              type="date"
              required
              defaultValue={today}
              max={today}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-emerald-500"
            />
            <FieldError errors={fieldErrors?.date} />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-gray-700">
              Honden <span className="text-red-500">*</span>
            </span>
            <button
              type="button"
              disabled={dogs.length === 0}
              onClick={() => setSelectedIds(allSelected ? [] : dogs.map((dog) => dog.id))}
              className="text-sm font-medium text-emerald-700 hover:text-emerald-900 disabled:text-gray-400"
            >
              {allSelected ? "Alles uitvinken" : "Alles aanvinken"}
            </button>
          </div>
          <div className="mt-2 grid max-h-64 gap-2 overflow-y-auto rounded-lg border border-gray-200 p-3 sm:grid-cols-2">
            {dogs.map((dog) => (
              <label key={dog.id} className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-emerald-50">
                <input
                  type="checkbox"
                  name="animalIds"
                  value={dog.id}
                  checked={selectedIds.includes(dog.id)}
                  onChange={() => toggleDog(dog.id)}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-emerald-700 focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-800">
                  <span className="font-medium">{dog.name}</span>
                  {dog.identificationNr && <span className="ml-2 text-xs text-gray-500">{dog.identificationNr}</span>}
                </span>
              </label>
            ))}
            {dogs.length === 0 && (
              <p className="text-sm text-gray-500">Er zijn momenteel geen honden in het asiel.</p>
            )}
          </div>
          <FieldError errors={fieldErrors?.animalIds} />
        </div>

        <div>
          <label htmlFor="bulk-notes" className="block text-sm font-medium text-gray-700">
            Opmerkingen
          </label>
          <textarea
            id="bulk-notes"
            name="notes"
            rows={2}
            maxLength={2000}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-emerald-500"
          />
        </div>

        <button
          type="submit"
          disabled={isPending || selectedIds.length === 0}
          className="rounded-lg bg-[#1b4332] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2d6a4f] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Bezig met opslaan..." : `Registreren op ${selectedIds.length} ${selectedIds.length === 1 ? "fiche" : "fiches"}`}
        </button>
      </form>
    </section>
  );
}
