# Story 10.84 – Medische behandeling voor meerdere honden registreren

Status: done

## Story

Als medewerker met medische rechten wil ik een vaccinatie, ontworming of vlooienbehandeling in één handeling voor meerdere honden registreren, zodat dezelfde datum en hetzelfde product zonder dubbel invoerwerk op iedere betrokken dierenfiche staan.

## Acceptance Criteria

- [x] 1. Op het medisch overzicht kan een bevoegde gebruiker een behandeling, product en registratiedatum kiezen en één of meer honden aanvinken die momenteel in het asiel verblijven.
- [x] 2. De toepassing gebruikt de bestaande vaccinatie- en ontwormingsproducten; voor een vlooienbehandeling blijft een product van maximaal 50 tekens mogelijk.
- [x] 3. Na bevestiging wordt per unieke geselecteerde hond één bestaand medisch fiche-item opgeslagen met dezelfde datum, hetzelfde product en eventuele opmerking.
- [x] 4. De server controleert rechten en valideert de volledige selectie voordat iets wordt opgeslagen. Een ongeldige, dubbele of niet meer beschikbare selectie veroorzaakt geen gedeeltelijke registratie.
- [x] 5. Elke aangemaakte registratie houdt de bestaande auditregistratie en de uitvoerder bij. Het medisch overzicht en de dierenfiches worden na succes ververst.
- [x] 6. Geautomatiseerde tests dekken rechten, invoercontrole, unieke selectie, de drie soorten behandeling, auditregistratie en foutafhandeling.

## Tasks / Subtasks

- [x] Leg de ontbrekende bulkactie eerst vast in een falende regressietest (AC: 3–6).
- [x] Voeg gedeelde servervalidatie toe die de bestaande productlijsten hergebruikt (AC: 2, 4).
- [x] Implementeer één serveractie die alle honden valideert en daarna de fiche-items opslaat en auditeert (AC: 3–5).
- [x] Voeg het bulkformulier toe aan het medisch overzicht met uitsluitend honden die in het asiel verblijven (AC: 1–3).
- [x] Voer de volledige CI en adversariële code-review uit; controleer preview en bereid de productiecontrole en functionele testinstructie voor (AC: 1–6).

## Dev Notes

Gebruik de bestaande tabellen `vaccinations` en `dewormings`; maak geen nieuwe tabel of migratie. `dewormings.category` onderscheidt `ontworming` en `vlooien`. Hergebruik `VACCINATION_TYPES`, `DEWORMING_TYPES`, `medical:first_check`, `getAnimalsInShelter`, `logAudit` en `todayInBrussels`. Selecteer uitsluitend honden met `isInShelter`; controleer dat opnieuw op de server. Valideer alle IDs vóór de ene bulk-insert zodat een verouderde selectie niets gedeeltelijk schrijft. Houd alle voorbeelden fictief.

### Project Structure Notes

- Serveractie: `src/lib/actions/bulk-medical-treatments.ts`
- Validatie: `src/lib/validations/bulk-medical-treatments.ts`
- UI: `src/components/beheerder/medisch/BulkMedicalTreatmentForm.tsx`
- Pagina: `src/app/(beheerder)/beheerder/medisch/page.tsx`
- Tests naast acties en validaties, met Vitest-mocks uit de bestaande medische acties.

### References

- `AGENTS.md`
- `_bmad-output/planning-artifacts/architecture.md`
- `_bmad-output/planning-artifacts/epics.md`
- `src/lib/actions/vaccinations.ts`
- `src/lib/actions/dewormings.ts`
- `src/app/(beheerder)/beheerder/medisch/page.tsx`
- `.github/workflows/ci.yml`

## Dev Agent Record

### Agent Model Used

Codex

### Debug Log References

De eerste PR-kandidaat bevatte alleen de regressietest. De verplichte CI-job faalde in de TypeScript-stap omdat de bulkactie nog niet bestond, waarmee de ontbrekende werking reproduceerbaar is vastgelegd.

### Completion Notes List

De bestaande individuele medische registraties blijven ongewijzigd. De nieuwe actie schrijft dezelfde bestaande fiche-items voor een vooraf volledig gecontroleerde selectie.

De verplichte pull-requestcontrole slaagde met 329 testbestanden en 4.157 tests, pakketcontrole, lint, TypeScript en productiebuild. De Vercel-preview werd als gereed gemeld.

### File List

- _bmad-output/implementation-artifacts/10-84-medische-bulkregistratie.md
- _bmad-output/implementation-artifacts/sprint-status.yaml
- _bmad-output/planning-artifacts/epics.md
- src/app/(beheerder)/beheerder/medisch/page.tsx
- src/components/beheerder/medisch/BulkMedicalTreatmentForm.test.tsx
- src/components/beheerder/medisch/BulkMedicalTreatmentForm.tsx
- src/lib/actions/bulk-medical-treatments.test.ts
- src/lib/actions/bulk-medical-treatments.ts
- src/lib/validations/bulk-medical-treatments.test.ts
- src/lib/validations/bulk-medical-treatments.ts
- src/lib/voortgang/data.json

## Senior Developer Review (AI)

Goedgekeurd op 23 december 2026 na drie concrete verbeteringen.

- Het formulier was zichtbaar voor rollen zonder `medical:first_check`, hoewel de server de actie terecht weigerde. De pagina toont het formulier nu alleen aan bevoegde gebruikers.
- Een toekomstige datum kon een reeds uitgevoerde behandeling voorstellen. De server weigert toekomstige datums in Brusselse tijd en het datumveld gebruikt dezelfde bovengrens.
- De eerste tests bewezen nog geen geslaagde vlooienregistratie en geen interactie met de meervoudige selectie. Actie-, validatie- en componenttests dekken nu de drie behandelingen, selecteren van meerdere honden en productwissels.

De bulk-insert gebeurt pas nadat alle unieke IDs tegen de actuele honden in het asiel zijn gecontroleerd. De bestaande tabellen, productlijsten, rechten en auditacties worden hergebruikt; er is geen migratie en geen productiegegevens zijn benaderd.

## Change Log

23 december 2026 – Story aangemaakt; regressietest en implementatie van medische bulkregistratie toegevoegd.
