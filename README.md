# Sttar FreeLLMAPI

A Render deployment wrapper for [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi). The upstream production Docker image includes the React dashboard and the OpenAI-compatible API server.

## Deploy

This repository includes `render.yaml` for a Singapore-region Render Web Service. The service uses the upstream image through the root `Dockerfile`.

Required environment variable:

- `ENCRYPTION_KEY`: a stable 64-character hexadecimal value. Keep it private and unchanged across redeploys.

Health check: `/api/ping`.

## Database storage

Free Render web services have ephemeral filesystems, so the local SQLite database is not durable by itself. Two options:

1. **Persistent disk (recommended):** upgrade the Render web service to a paid plan and attach a disk mounted at `/app/server/data`.
2. **Free-plan workaround:** deploy the small authenticated Cloudflare R2 backup worker in `backup-worker/`. Then set `FREEAPI_DB_BACKUP_URL` and `FREEAPI_DB_BACKUP_TOKEN` on the Render service. FreeLLMAPI will encrypt and upload backups periodically, then restore one when the database file is absent. This is backup/restore, not a live persistent disk; the most recent few minutes of changes can be lost after an unexpected restart.

Follow [backup-worker/README.md](backup-worker/README.md) for setup.

## First login

On first startup, the server prints a one-time setup code in the Render service logs. Use that code when creating the first dashboard account. Do not share the code or your provider API keys.

## Upstream project

- Source: https://github.com/tashfeenahmed/freellmapi
- License: MIT (see the upstream repository)
