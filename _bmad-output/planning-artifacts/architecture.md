# Technische afspraken voor wijzigingen

De webapp gebruikt Next.js App Router, React, TypeScript, PostgreSQL en Drizzle. De vastgezette versies staan in package-lock.json. Volg bestaande voorbeelden binnen de betrokken module.

De pagina's onder src/app gebruiken componenten uit src/components. Serveracties staan in src/lib/actions, leesfuncties in src/lib/queries en invoercontrole in src/lib/validations. Controleer rechten op de server, beperk toegang tot noodzakelijke gegevens en behoud de bestaande auditregistratie. Gebruik voor tests de mocks en fictieve voorbeelden uit de betrokken module. Voer geen test uit op productiedata.

De workflow in .github/workflows/ci.yml controleert pull requests. Vercel publiceert vanuit master. Controleer zowel de status van de juiste commit als het werkelijk gepubliceerde gedrag. Escaleer beslissingen over dataverlies, migraties, rechten en wijzigingen aan de infrastructuur naar de beheerder.
