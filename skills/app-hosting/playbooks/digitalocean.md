# DigitalOcean App Platform

Managed containers from a repo or image, described by an app spec (`.do/app.yaml`), with Managed Databases beside them.

## Set up
1. Create the app from the repo; add each component (web service for the site, web service for the CMS) with its source directory and run command.
2. Add a **Managed Postgres** (or a dev database for previews) and bind it; the app gets `${db.DATABASE_URL}`.
3. **No persistent disk** for app components: uploads go to **Spaces** (S3-compatible). Payload: `@payloadcms/storage-s3` with the Spaces endpoint, region, bucket, key and secret.
4. Export the spec (`doctl apps spec get <app-id>`) into `.do/app.yaml`, commit it, and check edits with `doctl apps spec validate`.
5. Domains in the app's Settings; certificates are automatic.

## Traps
- Choose the region once (Frankfurt or London are nearest to southern Africa among the usual choices); app and database in the same one.
- Instance sizes are fixed monthly prices: easy to quote, but a Next.js build may need more memory than the smallest size; build failures with "killed" mean memory.
