# Database migration policy

`kd-app` is the sole owner of the shared PostgreSQL migration chain used by POS and Admin. The chain has been consolidated into one clean initial migration (`00000000000000_init`) representing the complete hardened schema.

Fresh staging/demo database:

```bash
npm run db:reset
```

Deploying an existing database:

```bash
npm run db:migrate:deploy
```

Never run `migrate reset` against production. Never run `db push --force-reset` against production.
