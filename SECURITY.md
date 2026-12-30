# Security and release checks

Report suspected incidents privately to the repository administrators. Keep personal
data, authentication links, access tokens and production logs out of issues and CI.
Restrict deploy and database access to named operators with MFA. Review access monthly
and on every departure. Revoke active sessions and integration access when removing a user.

## Release

- Review Dependabot alerts and dependency updates weekly. Triage critical findings
  immediately. Record owner, justification, mitigation and expiry for exceptions.
- Review changes with a second maintainer. On a clean checkout run npm ci, npm run
  security, npm run lint, npm run typecheck, npm test and npm run build. Run applicable
  browser and database tests against isolated fixtures. Never point tests at production.
- Verify signed-out, allowed, revoked and wrong-role cases at the server boundary.
  Check sign-in, core transactions, error responses and security headers in a browser.
  Review CSP report-only events locally before enforcing additional source restrictions.
- Record the tested commit, checks and production alias. Compare Vercel's production SHA
  to the reviewed commit. If a check fails, stop promotion or restore the last verified
  compatible deployment. Do not roll back a security patch without containment.

## Recovery

Before a schema change, record a restore point and test migrations on an isolated branch.
Quarterly, restore to a separate private database with integrations disabled. Verify row
counts, relationships, grants, recent revisions and representative reads. Record owner,
retention, restore timestamp, elapsed recovery time and results. Dispose of the test copy.
For suspected exposure, preserve restricted audit evidence, contain affected access,
rotate compromised credentials and verify the replacement before ending the incident.

## Authenticatie voor medewerkers

Gebruik voor elke omgeving een eigen lege database en een eigen afgeschermde
NINOVE_MFA_KEY met 32 willekeurige bytes als 64 hexadecimale tekens. Voer
src/lib/db/migrations/staff-login-security.sql vóór de eerste uitrol uit.
De tabel bevat per bekend account een gedeelde teller en na inschrijving
uitsluitend versleuteld sleutelmateriaal, een factor-ID en de laatst gebruikte
tijdstap. Wijzig de encryptiesleutel alleen via een geplande herinschrijving
of herencryptie.

1. Kies op het eigen toestel Beheerder en vink Authenticator instellen aan.
2. Meld je met je huidige wachtwoord aan en voer de privésleutel rechtstreeks
   in een authenticator in als tijdgebonden code. Deel de sleutel met niemand.
3. Bevestig binnen vijf minuten met de zescijferige code. Controleer daarna
   in een privévenster dat alleen een nieuw gegenereerde code toegang geeft.
   Eerder geopende sessies verliezen hun geldigheid na inschrijving.

De inschrijving is vrijwillig zolang niet vastligt welke medewerkers verplicht
moeten deelnemen. Na inschrijving kan een wachtwoord alleen geen toegang geven.
Bij verlies van het toestel controleert een bevoegde medewerker de identiteit
onafhankelijk. Trek de betrokken sessies in, bevestig de herinschrijving en
registreer de handeling buiten de openbare repository. Neem nooit codes,
aanmeldgegevens of persoonsgegevens op in een issue of testlog.
