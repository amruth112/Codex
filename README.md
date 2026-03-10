# SupplierOS

Production-oriented v1 of a multi-tenant supplier compliance SaaS.

## Stack
- Next.js 15 + TypeScript + Tailwind
- Prisma + PostgreSQL
- Cookie session auth (email/password)
- AI extraction via OpenAI-compatible API
- Unit tests (Vitest) + E2E (Playwright)

## Local setup
1. `cp .env.example .env`
2. `docker compose up -d`
3. `npm install`
4. `npm run prisma:generate`
5. `npx prisma migrate dev --name init`
6. `npm run prisma:seed`
7. `npm run dev`

## Demo credentials
Password for all demo users: `SupplierOS123!`
- ava.owner@supplieros.demo (Owner)
- liam.admin@supplieros.demo (Admin)
- maya.procurement@supplieros.demo (Procurement Manager)
- nora.compliance@supplieros.demo (Compliance Manager)
- owen.reviewer@supplieros.demo (Reviewer)
- zoe.viewer@supplieros.demo (Viewer)

## What is implemented
- Multi-tenant org/user/membership model and role checks
- Supplier CRUD + category-based requirements
- Document upload + text extraction pipeline + extracted fields
- Compliance checks + transparent risk scoring
- Approval workflow submission
- Alerts center + daily expiry job endpoint
- Copilot Q&A grounded in org supplier records
- Audit logging and seeded realistic demo data
- CSV import endpoint with duplicate detection

## Notes
- File storage currently uses local `fileKey` metadata abstraction, ready to swap for S3.
- OCR fallback and Slack/email dispatch adapters are scaffold-ready but not yet fully wired.
- Product offers recommendations and operational support, not legal advice.
