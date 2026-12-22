# Story 10.83 – Tests en ontwikkelworkflow voor verwerking in de cloud

Status: done

## Story

Als projectbeheerder wil ik dat wijzigingen voor de asielapp in de cloud gecontroleerd kunnen worden, zodat de kwaliteit van een release onafhankelijk is van mijn pc.

## Acceptance Criteria

- [x] 1. GitHub voert bij kandidaatwijzigingen voor master de door de architectuur voorgeschreven Vitest- en TypeScript-controles uit. Beide uitkomsten zijn afleesbaar en een fout blokkeert een geslaagde controle.
- [x] 2. De controles gebruiken het lockbestand en Node 24, hebben alleen leestoegang en vereisen geen productiegegevens of externe sleutels.
- [x] 3. De cloud kan de BMAD-opdrachten voor een wijziging vinden en de TDD-, review- en publicatiestappen volgen. Interne documenten blijven buiten de publieke repo.
- [x] 4. De inrichting is getest met een schone checkout. De bestaande route van GitHub naar Vercel blijft intact.

## Tasks / Subtasks

- [x] Leg eerst vast hoe de ontbrekende controles en workflow reproduceerbaar falen (1–3).
- [x] Realiseer de controles en verifieer op de bestaande testsuite welke randvoorwaarden nodig zijn (1–2).
- [x] Maak de ontwikkelinstructies en de BMAD-bronnen beschikbaar voor een schone cloudcheckout (3).
- [x] Herstel de drie reproduceerbaarheidsproblemen in de bestaande tests. Behoud de volledige controle op adreswaarschuwingen, tussentijds bewaren en bestandsinhoud (2, 4).
- [x] Controleer het resultaat, werk de sprint bij en volg de gebruikelijke releaseprocedure (4).

## Dev Notes

De workflow draait bij pull requests naar master en bij publicatie. Een lege lijst kooinummers is sinds 6b9ad1b geldig bij automatisch bewaren. De adrescontrole uit 89540fc hoort zowel een exacte treffer als een ontbrekend adres af te handelen. Gebruik voor bestandsvergelijking de naam, inhoud, grootte en het type. Multipart-uploads bewaren de oorspronkelijke wijzigingsdatum niet.

### References

- _bmad-output/planning-artifacts/architecture.md
- _bmad-output/planning-artifacts/epics.md
- package-lock.json, vitest.config.mts en tsconfig.json

## Dev Agent Record

### Agent Model Used

Codex

### Debug Log References

De schone uitgangsversie miste de workflow en de gedeelde projectinstructies. Drie tests waren afhankelijk van een externe dienst, een verouderde voorwaarde of een tijdstip.

### Completion Notes List

De drie controles op de inrichting, de gerichte tests, ESLint, TypeScript en de 4.136 tests uit de volledige suite zijn geslaagd. Publicatie volgt na beoordeling en controle in GitHub Actions.

## Senior Developer Review (AI)

Goedgekeurd op 22 december 2026 na drie verbeteringen.

- Handmatige runs konden de controle op een push naar master annuleren. De CI-groep is nu gescheiden per gebeurtenis.
- De test voor automatisch bewaren dekte alleen een lege waarde. Nu wordt ook een ontbrekend veld gecontroleerd.
- De foto bestond alleen uit nullen. De test vergelijkt nu herkenbare bytes en controleert één enkele upload.

De workflow geeft geen schrijftoegang, bewaart geen checkoutreferenties voor authenticatie en geeft geen productiegeheimen door. TypeScript en Vitest rapporteren beide na een geslaagde installatie. De wijziging raakt geen runtimecode. Zie de [workflowsyntaxis](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) en [statusfuncties](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions) van GitHub.

## Change Log

22 december 2026 – CI en BMAD voor cloudontwikkeling ingericht. Tests reproduceerbaar gemaakt en review verwerkt.

### File List

- .claude/commands/bmad-bmm-code-review.md
- .claude/commands/bmad-bmm-correct-course.md
- .claude/commands/bmad-bmm-create-story.md
- .claude/commands/bmad-bmm-dev-story.md
- .claude/commands/bmad-bmm-retrospective.md
- .claude/commands/bmad-bmm-sprint-planning.md
- .claude/commands/bmad-bmm-sprint-status.md
- .github/workflows/ci.yml
- AGENTS.md
- _bmad-output/implementation-artifacts/10-83-cloudverwerking-en-ci.md
- _bmad-output/implementation-artifacts/sprint-status.yaml
- _bmad-output/planning-artifacts/architecture.md
- _bmad-output/planning-artifacts/epics.md
- _bmad/LICENSE
- _bmad/_config/agent-manifest.csv
- _bmad/bmm/config.yaml
- _bmad/bmm/workflows/4-implementation/code-review/checklist.md
- _bmad/bmm/workflows/4-implementation/code-review/instructions.xml
- _bmad/bmm/workflows/4-implementation/code-review/workflow.yaml
- _bmad/bmm/workflows/4-implementation/correct-course/checklist.md
- _bmad/bmm/workflows/4-implementation/correct-course/instructions.md
- _bmad/bmm/workflows/4-implementation/correct-course/workflow.yaml
- _bmad/bmm/workflows/4-implementation/create-story/checklist.md
- _bmad/bmm/workflows/4-implementation/create-story/instructions.xml
- _bmad/bmm/workflows/4-implementation/create-story/template.md
- _bmad/bmm/workflows/4-implementation/create-story/workflow.yaml
- _bmad/bmm/workflows/4-implementation/dev-story/checklist.md
- _bmad/bmm/workflows/4-implementation/dev-story/instructions.xml
- _bmad/bmm/workflows/4-implementation/dev-story/workflow.yaml
- _bmad/bmm/workflows/4-implementation/retrospective/instructions.md
- _bmad/bmm/workflows/4-implementation/retrospective/workflow.yaml
- _bmad/bmm/workflows/4-implementation/sprint-planning/checklist.md
- _bmad/bmm/workflows/4-implementation/sprint-planning/instructions.md
- _bmad/bmm/workflows/4-implementation/sprint-planning/sprint-status-template.yaml
- _bmad/bmm/workflows/4-implementation/sprint-planning/workflow.yaml
- _bmad/bmm/workflows/4-implementation/sprint-status/instructions.md
- _bmad/bmm/workflows/4-implementation/sprint-status/workflow.yaml
- _bmad/core/tasks/validate-workflow.xml
- _bmad/core/tasks/workflow.xml
- src/app/api/wandelaar/upload-photo/route.test.ts
- src/lib/actions/stray-cat-campaigns.test.ts
- src/lib/validations/stray-cat-campaigns.test.ts
