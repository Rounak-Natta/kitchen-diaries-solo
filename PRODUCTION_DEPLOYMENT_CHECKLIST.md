# POS production checklist

- Use staging before production. Never run `migrate reset` on production.
- `npm ci`
- `npm run db:generate`
- `npx prisma validate`
- `npm run db:migrate:deploy`
- Seed only a fresh/demo database.
- `npm run typecheck`
- `npm run lint`
- `npm run test:all`
- `npm run check:pwa`
- `npm run build`
- Verify HTTPS, secure cookies, secrets, backups, tenant isolation.
- Browser test online -> offline -> order -> browser restart -> reconnect -> sync -> duplicate check.
