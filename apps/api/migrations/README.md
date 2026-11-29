# Database migrations — P03

No executable migration exists yet. Create real migrations only after reviewing [the data model](../docs/02-data-model.md).

1. Choose one migration runner and document its exact up/down commands.
2. Add sessions/ownership and jobs tables with required constraints and indexes.
3. Add scoped idempotency records with a unique `(owner_id, key)` constraint.
4. Add lease/version and cleanup fields with indexes supporting worker claims and expiry.
5. Verify a fresh database can migrate up; verify migration failure is visible at startup/deployment.

Do not create an empty migration that appears to provision a usable schema. SQL belongs here; transaction behavior and query implementations belong in `internal/postgres`.
