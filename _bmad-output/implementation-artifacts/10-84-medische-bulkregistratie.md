# Story 10.84 – Medische behandeling voor meerdere honden registreren

Status: in-progress

## Story

Als medewerker met medische rechten wil ik een vaccinatie, ontworming of vlooienbehandeling in één handeling voor meerdere honden registreren, zodat dezelfde datum en hetzelfde product zonder dubbel invoerwerk op iedere betrokken dierenfiche staan.

## Acceptance Criteria

- [ ] 1. Op het medisch overzicht kan een bevoegde gebruiker een behandeling, product en registratiedatum kiezen en één of meer honden aanvinken die momenteel in het asiel verblijven.
- [ ] 2. De toepassing gebruikt de bestaande vaccinatie- en ontwormingsproducten; voor een vlooienbehandeling blijft een product van maximaal 50 tekens mogelijk.
- [ ] 3. Na bevestiging wordt per unieke geselecteerde hond één bestaand medisch fiche-item opgeslagen met dezelfde datum, hetzelfde product en eventuele opmerking.
- [ ] 4. De server controleert rechten en valideert de volledige selectie voordat iets wordt opgeslagen. Een ongeldige, dubbele of niet meer beschikbare selectie veroorzaakt geen gedeeltelijke registratie.
- [ ] 5. Elke aangemaakte registratie houdt de bestaande auditregistratie en de uitvoerder bij. Het medisch overzicht en de dierenfiches worden na succes ververst.
- [ ] 6. Geautomatiseerde tests dekken rechten, invoercontrole, unieke selectie, de drie soorten behandeling, auditregistratie en foutafhandeling.

## Tasks / Subtasks

- [x] Leg de ontbrekende bulkactie eerst vast in een falende regressietest (AC: 3–6).
- [x] Voeg gedeelde servervalidatie toe die de bestaande productlijsten hergebruikt (AC: 2, 4).
- [x] Implementeer één serveractie die alle honden valideert en daarna de fiche-items opslaat en auditeert (AC: 3–5).
- [x] Voeg het bulkformulier toe aan het medisch overzicht met uitsluitend honden die in het asiel verblijven (AC: 1–3).
- [ ] Voer de volledige CI, adversariële code-review, productiecontrole en functionele testinstructie uit (AC: 1–6).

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

### File List

- _bmad-output/implementation-artifacts/10-84-medische-bulkregistratie.md
- _bmad-output/implementation-artifacts/sprint-status.yaml
- _bmad-output/planning-artifacts/epics.md
- src/app/(beheerder)/beheerder/medisch/page.tsx
- src/components/beheerder/medisch/BulkMedicalTreatmentForm.tsx
- src/lib/actions/bulk-medical-treatments.test.ts
- src/lib/actions/bulk-medical-treatments.ts
- src/lib/validations/bulk-medical-treatments.test.ts
- src/lib/validations/bulk-medical-treatments.ts
- src/lib/voortgang/data.json

## Change Log

23 december 2026 – Story aangemaakt; regressietest en implementatie van medische bulkregistratie toegevoegd.
