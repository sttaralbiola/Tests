# FreeLLMAPI encrypted backup worker

This tiny Cloudflare Worker exposes the authenticated HTTP GET and PUT endpoint expected by FreeLLMAPI's `FREEAPI_DB_BACKUP_URL` setting. The database backup payload is already encrypted by FreeLLMAPI before it reaches this worker.

## One-time setup

1. Create a Cloudflare R2 bucket named `sttar-freellmapi-backups`.
2. Import this repository into Cloudflare Workers, using `backup-worker` as the worker root directory, or deploy this folder with Wrangler.
3. Add an R2 bucket binding named `DB_BACKUPS` pointing to `sttar-freellmapi-backups`.
4. Add a Worker secret named `BACKUP_TOKEN`. Generate a long random token; do not commit it.
5. Deploy the Worker and copy its `workers.dev` URL.

For Wrangler, from this directory:

```sh
npx wrangler secret put BACKUP_TOKEN
npx wrangler deploy
```

The bucket binding is declared in `wrangler.toml`; create the bucket first.

## Render environment variables

Set these on the FreeLLMAPI Render web service:

- `FREEAPI_DB_BACKUP_URL`: `https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/backup`
- `FREEAPI_DB_BACKUP_TOKEN`: the exact same token stored as the Worker secret `BACKUP_TOKEN`
- `FREEAPI_DB_BACKUP_INTERVAL_MS`: `300000` (five minutes)

Keep `ENCRYPTION_KEY` stable on Render. FreeLLMAPI uses it to protect provider keys. When `FREEAPI_DB_BACKUP_KEY` is not set, FreeLLMAPI also uses `ENCRYPTION_KEY` to encrypt the backup payload.

## Important limitation

This is encrypted backup-and-restore, not a mounted live disk. Free Render instances still lose their local SQLite file when they spin down, restart, or redeploy. FreeLLMAPI restores the most recent remote backup on the next start; changes made since the last successful backup may be lost. For uninterrupted database persistence, use a paid Render web service with a persistent disk mounted at `/app/server/data`.
