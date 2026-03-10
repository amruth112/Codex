# Deployment Guide
- Provision Postgres + Redis.
- Set env vars from `.env.example`.
- Run migrations: `npx prisma migrate deploy`.
- Seed optional demo data: `npm run prisma:seed`.
- Build/start app: `npm run build && npm start`.
- Schedule `POST /api/jobs/daily` once per day using cron.
