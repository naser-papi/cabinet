# Deploying SAKA

This guide deploys the Cabinet site to an Ubuntu VPS that already has Docker, Docker Compose, Caddy, and a separate PostgreSQL Compose project. A push to `main` builds an image, publishes it to GitHub Container Registry, applies Prisma migrations, and restarts only the Next.js container.

`/etc/caddy/Caddyfile` is a file. Edit it with `sudo nano /etc/caddy/Caddyfile`. Do not `cd` into it.

## 1. Architecture

```text
GitHub main
  -> GitHub Actions (typecheck, lint, Docker build)
  -> ghcr.io/naser-papi/cabinet:<commit sha>
  -> SSH to the VPS
  -> /srv/apps/cabinet/vps-deploy.sh
       -> pull the SHA image and the SHA-migrate image
       -> prisma migrate deploy
       -> restart the cabinet container on 127.0.0.1:3000
       -> GET /api/health
Caddy on the host terminates HTTPS and proxies to 127.0.0.1:3000.
PostgreSQL stays in /srv/db on the existing Docker network backend. The site runs from /srv/apps/cabinet. The production database name is cabinet.
```

The application image runs as a non-root user. The migration image is a separate build target and is not the process that serves traffic. Redeploying the site does not recreate the database volume.

## 2. Prerequisites

- The repository is on GitHub as `naser-papi/cabinet`.
- The VPS has Ubuntu, Docker Engine, the Docker Compose plugin, Caddy, and PostgreSQL already running in Docker.
- A domain name can point at the VPS.
- Local development uses macOS, Node.js 22, and npm.

## 3. Repository configuration

On your Mac, from the repository:

```bash
git status
```

Commit the deployment files when you are ready. Do not commit `.env`. The safe examples are `.env.example` and `.env.production.example`.

Do not push to `main` until the GitHub secrets below exist, or the first workflow will fail at the SSH step.

## 4. Local development

On your Mac:

```bash
npm install
cp .env.example .env
```

Edit `.env` with the local Postgres URL. The current local server is user `postgres` on port `5433`, database `saka`.

```bash
npm run db:generate
npm run db:deploy
npm run dev
```

`npm run db:migrate` creates a new migration during development. `npm run db:push` still updates a local database without a migration file. Production never uses `db push`. `npm run db:studio` opens Prisma Studio against the URL in `.env`.

`docker-compose.dev.yml` starts an optional local Postgres on port 5434. It is not used on the VPS. The root `docker-compose.yml` is the production file copied to `/srv/apps/cabinet`.

## 5. GitHub Actions secrets and variables

In the GitHub repository, open Settings, then Secrets and variables, then Actions.

Secrets:

| Name | Value |
| --- | --- |
| `VPS_HOST` | VPS IP address or DNS name |
| `VPS_USER` | SSH user that can run Docker |
| `VPS_PORT` | SSH port, usually `22` |
| `VPS_SSH_KEY` | Private key for that user, including the BEGIN and END lines |
| `VPS_HOST_FINGERPRINT` | `SHA256:` fingerprint of the VPS host key |

Variable:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://cabinet.nabz.online` with no trailing slash |

`DATABASE_URL` and `ADMIN_PASSWORD` stay in `/srv/apps/cabinet/.env` on the VPS. The workflow does not receive them and does not print them.

On your Mac, read the fingerprint you should store:

```bash
ssh-keyscan -p 22 YOUR_VPS_HOST | ssh-keygen -lf -
```

Copy the `SHA256:` value into `VPS_HOST_FINGERPRINT`.

## 6. GHCR configuration

The workflow logs in with `GITHUB_TOKEN` and pushes:

- `ghcr.io/naser-papi/cabinet:<40-character commit sha>`
- `ghcr.io/naser-papi/cabinet:latest`
- `ghcr.io/naser-papi/cabinet:<sha>-migrate`
- `ghcr.io/naser-papi/cabinet:latest-migrate`

The VPS pulls the SHA tags. `latest` is only a convenience pointer.

If the package is private, create a GitHub personal access token with `read:packages` only. On the VPS, once:

```bash
docker login ghcr.io -u YOUR_GITHUB_USERNAME
```

Paste the read-only token when prompted. Docker stores it for later pulls. Do not put this token in the repository or in `/srv/apps/cabinet/.env`.

After the first push, open the package settings on GitHub and grant the repository Actions access if GHCR asks for it.

## 7. VPS directory setup

On the VPS. PostgreSQL already lives at `/srv/db`. Do not create another database directory, and do not replace `/srv/db/docker-compose.yml`, `/srv/db/.env`, or the database volume.

```bash
sudo mkdir -p /srv/apps/cabinet
sudo chown "$USER":"$USER" /srv/apps/cabinet
```

`/srv/apps/cabinet` receives only `docker-compose.yml`, the deploy scripts, and `.env`. The workflow copies the compose file and scripts on each deploy. It does not replace `.env`. The deploy script updates only the `IMAGE_TAG` line in that file, using the commit SHA that GitHub Actions just built. You do not set `IMAGE_TAG` yourself. The SSH user must be allowed to write to `/srv/apps/cabinet`.

## 8. Existing PostgreSQL verification

On the VPS:

```bash
cd /srv/db
docker compose ps
docker compose exec postgres pg_isready -U cabinetuser -d cabinet
```

The Postgres service name is `postgres`. Its data is the bind mount `./postgres` under `/srv/db`, not a named volume. Do not delete that directory, and do not run `docker compose down -v`. Leave the Mongo service in that file as it is.

## 9. Docker network configuration

Postgres is already attached to the external network `backend`. Do not create `saka-network`, and do not edit `/srv/db/docker-compose.yml` to add another network.

Confirm the network exists:

```bash
docker network inspect backend
```

The application compose file joins that same network. From the application container, the database host is the Compose service name `postgres` and the port is `5432`. The container name `pg` also resolves, but `postgres` is the name to use. Do not use `cabinet`, `localhost`, or the host port `5432` inside `DATABASE_URL`. The name `cabinet` is the application container.

## 10. Production environment configuration

On the VPS:

```bash
cd /srv/apps/cabinet
nano .env
```

Use the template in `.env.production.example`:

```bash
DATABASE_URL="postgresql://cabinetuser:DB_PASSWORD@postgres:5432/cabinet?schema=public"
ADMIN_PASSWORD="STRONG_RANDOM_PASSWORD"
NEXT_PUBLIC_SITE_URL="https://cabinet.nabz.online"
NODE_ENV="production"
```

`ADMIN_PASSWORD` must be at least 16 characters and must not be the database password. The values `change-me`, `password`, `admin`, `saka`, and `secret` are rejected in production, and the order desk will not open.

`NEXT_PUBLIC_SITE_URL` in this file documents the public origin. The value that is baked into metadata is the GitHub variable of the same name, which must match. Restrict the file:

```bash
chmod 600 /srv/apps/cabinet/.env
```

Create the application database from the existing Postgres project. Use the admin user already defined in `/srv/db/.env`. Do not paste that password into chat or into the repository.

```bash
cd /srv/db
docker compose exec postgres psql -U cabinetuser -d postgres -c "SELECT datname FROM pg_database WHERE datname = 'cabinet';"
```

`POSTGRES_DB` in `/srv/db/.env` creates `cabinet` only the first time the data directory is empty. If that query returns one row, the database already exists and the existing user `cabinetuser` can own the app connection. Skip creating another role. Keep `/srv/db/.env` unchanged. Changing `POSTGRES_PASSWORD` in that file does not change the password already stored in the data directory.

## 11. Prisma migration setup

The repository contains `prisma/migrations/20261218143000_init`. Production applies it with `prisma migrate deploy`.

Fresh database, with no `CabinetOrder` table yet: the deploy script runs the migration for you. No extra command.

Existing database that was created earlier with `prisma db push`: do not let the first deploy create the table again. Take a backup first (section 19). Then confirm the live table matches the migration. From a machine that has the URL, or from a one-off container after the images exist:

```bash
cd /srv/apps/cabinet
docker compose -f docker-compose.yml --profile tools run --rm --no-deps --entrypoint npx migrate \
  prisma migrate resolve --applied 20261218143000_init
```

Run this only after one deploy has written `IMAGE_TAG` into `.env`. A fresh database does not need this command.

Run `migrate resolve` only after you have compared the live columns with `prisma/migrations/20261218143000_init/migration.sql`. If the live table differs, stop and write a forward migration. Do not run `prisma migrate reset` or `prisma db push --accept-data-loss`.

Before any later migration that could drop or rewrite data, take a backup.

## 12. First deployment

1. On your Mac, commit and push the deployment files to `main` only after the secrets, the VPS `.env`, the Docker network, and `docker login ghcr.io` are done.
2. GitHub Actions builds and deploys that commit.
3. On the VPS, watch the result:

```bash
cd /srv/apps/cabinet
docker compose -f docker-compose.yml ps
curl -fsS http://127.0.0.1:3000/api/health
```

A healthy response is `{"status":"ok"}`.

## 13. Caddy configuration

On the VPS, Caddy is installed on the host. Open the file:

```bash
sudo nano /etc/caddy/Caddyfile
```

Add the site block from `deploy/Caddyfile`. Leave every other site block as it is.

```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

`reload` keeps existing connections. Use `sudo systemctl status caddy` if reload fails. Do not install Nginx or another proxy.

To serve `www` as well, uncomment the redirect in `deploy/Caddyfile` and keep `NEXT_PUBLIC_SITE_URL` on the canonical host.

## 14. DNS and HTTPS verification

At your DNS host, create an A record from `cabinet.nabz.online` to the VPS address. After it resolves:

```bash
curl -I https://cabinet.nabz.online/fa
curl -I https://cabinet.nabz.online/api/health
```

Caddy requests the certificate on the first HTTPS visit. The health URL should return `200`. The Persian home page should return `200`.

## 15. Subsequent automatic deployments

Push to `main`, or run the Deploy workflow manually from the Actions tab. Each run:

1. Installs dependencies and generates Prisma Client with a dummy database URL.
2. Runs TypeScript and ESLint. There is no separate automated test suite in this repository.
3. Builds the commit SHA image and the matching migrate image.
4. Copies `docker-compose.yml` and the scripts to `/srv/apps/cabinet`. Secrets in `.env` stay in place. The script records the new commit SHA in the `IMAGE_TAG` line.
5. Pulls those images, runs migrations, restarts the app, and requests `/api/health`.

A failed migration does not restart the running application. A failed health check starts the previous SHA again when one is recorded in `/srv/apps/cabinet/.previous-tag`.

## 16. Application health verification

On the VPS:

```bash
curl -fsS http://127.0.0.1:3000/api/health
docker inspect --format '{{.State.Health.Status}}' "$(docker compose -f /srv/apps/cabinet/docker-compose.yml ps -q cabinet)"
```

Through Caddy:

```bash
curl -fsS https://cabinet.nabz.online/api/health
```

`503` and `{"status":"unavailable"}` mean the process is up and PostgreSQL is not reachable. The body does not include the database URL or a stack trace.

## 17. Viewing application logs

On the VPS:

```bash
cd /srv/apps/cabinet
docker compose -f docker-compose.yml logs -f --tail 100 cabinet
```

Logs rotate at 10 MB, with five files kept. Migration output from the last deploy is in that command's history only for the one-off container. Re-run a status check with:

```bash
docker compose -f docker-compose.yml --profile tools run --rm --no-deps --entrypoint npx migrate prisma migrate status
```

## 18. Database connectivity testing

On the VPS, after a successful deploy:

```bash
cd /srv/apps/cabinet
docker compose -f docker-compose.yml exec cabinet node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>r.text()).then(console.log)"
```

To test DNS from the application network without printing the password:

```bash
docker compose -f docker-compose.yml exec cabinet getent hosts postgres
```

The standalone image may not include `getent`. The health request above is the check that matters.

## 19. Database backup and restore

On the VPS, from `/srv/db`.

Backup:

```bash
cd /srv/db
mkdir -p "$HOME/cabinet-backups"
docker compose exec -T postgres pg_dump -U cabinetuser -d cabinet -Fc > "$HOME/cabinet-backups/cabinet-$(date +%Y%m%d-%H%M).dump"
```

Restore into the existing `cabinet` database, which overwrites objects in that database:

```bash
cd /srv/db
docker compose exec -T postgres pg_restore -U cabinetuser -d cabinet --clean --if-exists < "$HOME/cabinet-backups/THE_DUMP_FILE.dump"
```

Take a backup before a migration that drops columns or tables. Restoring does not restart Caddy or the Next.js container.

## 20. Application rollback

On the VPS:

```bash
cd /srv/apps/cabinet
./vps-rollback.sh
```

This starts the image SHA stored in `.previous-tag` and checks `/api/health`. It does not run a down migration. If the new migration is incompatible with the previous image, restore the database backup from section 19 before rolling the image back.

The workflow does not delete the previous image. Do not run `docker image prune -a` or `docker volume prune` on this server.

## 21. Updating environment variables

On the VPS:

```bash
nano /srv/apps/cabinet/.env
cd /srv/apps/cabinet
docker compose -f docker-compose.yml up -d --no-deps cabinet
```

Changing `NEXT_PUBLIC_SITE_URL` in GitHub is not enough on its own. That value is compiled into the image, so change the repository variable and push a commit, or re-run the workflow, to rebuild metadata, the sitemap, and robots.txt.

Changing `DATABASE_URL` or `ADMIN_PASSWORD` needs only the recreate command above. Do not rebuild the image for those two. Leave the `IMAGE_TAG` line in place when you edit the file. The next push replaces that line with the new commit SHA.

## 22. Troubleshooting

`cd /etc/caddy/Caddyfile` fails because that path is a file. Use `sudo nano /etc/caddy/Caddyfile`.

`docker compose` says the network `backend` is missing. The database project already declares that network as external. Create it only if `docker network ls` does not list it: `docker network create backend`. Then start Postgres again from `/srv/db` with `docker compose up -d`. Do not delete `./postgres`.

`/api/health` returns 503. The app cannot open `DATABASE_URL`. The host must be `postgres`, the database name must be `cabinet`, and the password must be the one Postgres was initialized with:

```bash
docker network inspect backend
```

Migration failed and the site is still the old version. Read the Actions log for the Prisma error. The running container is left in place on purpose.

`password authentication failed` during migrate. The user in `/srv/apps/cabinet/.env` cannot log in. Fix `.env`, then re-run the workflow. Do not print the URL in a shell history you share.

Caddy returns 502. The app is not listening on `127.0.0.1:3000`. Check `docker compose ps` and the cabinet logs.

GitHub cannot push the image. Confirm the workflow has `packages: write` and that the `naser-papi` package name is allowed for that repository.

The VPS cannot pull. Run `docker login ghcr.io` again with a `read:packages` token.

Host key mismatch. The workflow stops before SSH. Update `VPS_HOST_FINGERPRINT` only after you confirm the new key is really your VPS.

## 23. Production maintenance checklist

- `ADMIN_PASSWORD` is long and is not `change-me`.
- PostgreSQL is not published on a public port.
- `/srv/apps/cabinet/.env` is mode `600` and is absent from git.
- Caddy is the only public entry, on 80 and 443.
- A recent `pg_dump` exists.
- The last GitHub Actions run is green.
- `curl -fsS https://cabinet.nabz.online/api/health` returns `{"status":"ok"}`.
- `/fa` and `/en` both return 200.
- The order desk at `/fa/studio` rejects a wrong password and accepts the production password.
