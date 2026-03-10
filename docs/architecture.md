# SupplierOS Architecture

- Next.js App Router UI + server actions.
- Prisma/Postgres multi-tenant schema (`orgId` scoped entities).
- Service layer in `lib/services` for extraction, compliance checks, risk scoring, copilot, auditing.
- Background daily jobs exposed at `/api/jobs/daily` and reusable runner in `lib/jobs/daily.ts`.
- Session auth via signed JWT cookie (`lib/auth/session.ts`) with org + role claims.
- Deterministic risk formula and evidence-backed copilot responses.
