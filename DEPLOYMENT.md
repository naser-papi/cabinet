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
PostgreSQL stays in /srv/db and joins the external network saka-network. The site runs from /srv/apps/cabinet. The production database name is cabinet.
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

`docker-compose.yml` in the repository root starts an optional local Postgres on port 5434. It is not used on the VPS.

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
| `NEXT_PUBLIC_SITE_URL` | `https://YOUR_DOMAIN` with no trailing slash |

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

`/srv/apps/cabinet` receives only `docker-compose.prod.yml`, the deploy scripts, and `.env`. The workflow copies the compose file and scripts on each deploy. It never writes `.env`. The SSH user must be allowed to write to `/srv/apps/cabinet`.

## 8. Existing PostgreSQL verification

On the VPS:

```bash
cd /srv/db
docker compose ps
docker compose exec POSTGRES_SERVICE_NAME pg_isready
```

Replace `POSTGRES_SERVICE_NAME` with the service name under `services:` in `/srv/db/docker-compose.yml`. Confirm the data volume is a named volume you intend to keep. Do not run `docker compose down -v`.

## 9. Docker network configuration

On the VPS, create the shared network once:

```bash
docker network create saka-network
```

Edit `/srv/db/docker-compose.yml` so the database service joins that network and keeps its current volume, published ports, and credentials. Add the network without removing the service's current networks:

```yaml
services:
  POSTGRES_SERVICE_NAME:
    networks:
      - default
      - saka

networks:
  saka:
    external: true
    name: saka-network
```

Then, from `/srv/db`:

```bash
docker compose up -d
```

This recreates the database container on the new network. It does not delete a named volume. Confirm the volume name in `docker volume ls` before and after.

From any later application container, the database host is `POSTGRES_SERVICE_NAME` and the port is `5432`. Do not use `localhost` or the host's published port inside `DATABASE_URL`.

## 10. Production environment configuration

On the VPS:

```bash
cd /srv/apps/cabinet
nano .env
```

Use the template in `.env.production.example`:

```bash
DATABASE_URL="postgresql://DB_USER:DB_PASSWORD@POSTGRES_SERVICE_NAME:5432/cabinet?schema=public"
ADMIN_PASSWORD="STRONG_RANDOM_PASSWORD"
NEXT_PUBLIC_SITE_URL="https://YOUR_DOMAIN"
NODE_ENV="production"
```

`ADMIN_PASSWORD` must be at least 16 characters. The values `change-me`, `password`, `admin`, `saka`, and `secret` are rejected in production, and the order desk will not open.

`NEXT_PUBLIC_SITE_URL` in this file documents the public origin. The value that is baked into metadata is the GitHub variable of the same name, which must match. Restrict the file:

```bash
chmod 600 /srv/apps/cabinet/.env
```

Create the application database from the existing Postgres project. Use the admin user already defined in `/srv/db/.env`. Do not paste that password into chat or into the repository.

```bash
cd /srv/db
docker compose exec POSTGRES_SERVICE_NAME psql -U POSTGRES_ADMIN -d postgres -c "CREATE DATABASE cabinet OWNER POSTGRES_ADMIN;"
```

Skip `CREATE DATABASE` if `cabinet` already exists. The user in `DATABASE_URL` must be allowed to connect to `cabinet` and to create tables. A dedicated role is preferable when you add one later:

```bash
docker compose exec POSTGRES_SERVICE_NAME psql -U POSTGRES_ADMIN -d postgres -c "CREATE USER cabinet_app WITH PASSWORD 'CHOOSE_A_PASSWORD';"
docker compose exec POSTGRES_SERVICE_NAME psql -U POSTGRES_ADMIN -d postgres -c "ALTER DATABASE cabinet OWNER TO cabinet_app;"
```

Put that user and password in `/srv/apps/cabinet/.env`. Do not reuse the local development password. Keep `/srv/db/.env` unchanged.

## 11. Prisma migration setup

The repository contains `prisma/migrations/20261218143000_init`. Production applies it with `prisma migrate deploy`.

Fresh database, with no `CabinetOrder` table yet: the deploy script runs the migration for you. No extra command.

Existing database that was created earlier with `prisma db push`: do not let the first deploy create the table again. Take a backup first (section 19). Then confirm the live table matches the migration. From a machine that has the URL, or from a one-off container after the images exist:

```bash
cd /srv/apps/cabinet
export IMAGE_TAG=THE_COMMIT_SHA
docker compose -f docker-compose.prod.yml --profile tools run --rm --no-deps --entrypoint npx migrate \
  prisma migrate resolve --applied 20261218143000_init
```

Run `migrate resolve` only after you have compared the live columns with `prisma/migrations/20261218143000_init/migration.sql`. If the live table differs, stop and write a forward migration. Do not run `prisma migrate reset` or `prisma db push --accept-data-loss`.

Before any later migration that could drop or rewrite data, take a backup.

## 12. First deployment

1. On your Mac, commit and push the deployment files to `main` only after the secrets, the VPS `.env`, the Docker network, and `docker login ghcr.io` are done.
2. GitHub Actions builds and deploys that commit.
3. On the VPS, watch the result:

```bash
cd /srv/apps/cabinet
docker compose -f docker-compose.prod.yml ps
curl -fsS http://127.0.0.1:3000/api/health
```

A healthy response is `{"status":"ok"}`.

## 13. Caddy configuration

On the VPS, Caddy is installed on the host. Open the file:

```bash
sudo nano /etc/caddy/Caddyfile
```

Add the site block from `deploy/Caddyfile`, with your domain in place of `YOUR_DOMAIN`. Leave every other site block as it is.

```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

`reload` keeps existing connections. Use `sudo systemctl status caddy` if reload fails. Do not install Nginx or another proxy.

To serve `www` as well, uncomment the redirect in `deploy/Caddyfile` and keep `NEXT_PUBLIC_SITE_URL` on the canonical host.

## 14. DNS and HTTPS verification

At your DNS host, create an A record from `YOUR_DOMAIN` to the VPS address. After it resolves:

```bash
curl -I https://YOUR_DOMAIN/fa
curl -I https://YOUR_DOMAIN/api/health
```

Caddy requests the certificate on the first HTTPS visit. The health URL should return `200`. The Persian home page should return `200`.

## 15. Subsequent automatic deployments

Push to `main`, or run the Deploy workflow manually from the Actions tab. Each run:

1. Installs dependencies and generates Prisma Client with a dummy database URL.
2. Runs TypeScript and ESLint. There is no separate automated test suite in this repository.
3. Builds the commit SHA image and the matching migrate image.
4. Copies `docker-compose.prod.yml` and the scripts to `/srv/apps/cabinet` without touching `.env`.
5. Pulls those images, runs migrations, restarts the app, and requests `/api/health`.

A failed migration does not restart the running application. A failed health check starts the previous SHA again when one is recorded in `/srv/apps/cabinet/.previous-tag`.

## 16. Application health verification

On the VPS:

```bash
curl -fsS http://127.0.0.1:3000/api/health
docker inspect --format '{{.State.Health.Status}}' "$(docker compose -f /srv/apps/cabinet/docker-compose.prod.yml ps -q cabinet)"
```

Through Caddy:

```bash
curl -fsS https://YOUR_DOMAIN/api/health
```

`503` and `{"status":"unavailable"}` mean the process is up and PostgreSQL is not reachable. The body does not include the database URL or a stack trace.

## 17. Viewing application logs

On the VPS:

```bash
cd /srv/apps/cabinet
docker compose -f docker-compose.prod.yml logs -f --tail 100 cabinet
```

Logs rotate at 10 MB, with five files kept. Migration output from the last deploy is in that command's history only for the one-off container. Re-run a status check with:

```bash
export IMAGE_TAG="$(cat .current-tag)"
docker compose -f docker-compose.prod.yml --profile tools run --rm --no-deps --entrypoint npx migrate prisma migrate status
```

## 18. Database connectivity testing

On the VPS, after a successful deploy:

```bash
cd /srv/apps/cabinet
export IMAGE_TAG="$(cat .current-tag)"
docker compose -f docker-compose.prod.yml exec cabinet node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>r.text()).then(console.log)"
```

To test DNS from the application network without printing the password:

```bash
docker compose -f docker-compose.prod.yml exec cabinet getent hosts POSTGRES_SERVICE_NAME
```

The standalone image may not include `getent`. The health request above is the check that matters.

## 19. Database backup and restore

On the VPS, from `/srv/db`. Replace the service name and the database user with the values in that project's compose file and `.env`.

Backup:

```bash
cd /srv/db
mkdir -p "$HOME/cabinet-backups"
docker compose exec -T POSTGRES_SERVICE_NAME pg_dump -U DB_USER -d cabinet -Fc > "$HOME/cabinet-backups/cabinet-$(date +%Y%m%d-%H%M).dump"
```

Restore into the existing `cabinet` database, which overwrites objects in that database:

```bash
cd /srv/db
docker compose exec -T POSTGRES_SERVICE_NAME pg_restore -U DB_USER -d cabinet --clean --if-exists < "$HOME/cabinet-backups/THE_DUMP_FILE.dump"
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
export IMAGE_TAG="$(cat .current-tag)"
docker compose -f docker-compose.prod.yml up -d --no-deps cabinet
```

Changing `NEXT_PUBLIC_SITE_URL` in GitHub is not enough on its own. That value is compiled into the image, so change the repository variable and push a commit, or re-run the workflow, to rebuild metadata, the sitemap, and robots.txt.

Changing `DATABASE_URL` or `ADMIN_PASSWORD` needs only the recreate command above. Do not rebuild the image for those two.

## 22. Troubleshooting

`cd /etc/caddy/Caddyfile` fails because that path is a file. Use `sudo nano /etc/caddy/Caddyfile`.

`docker compose` says the network `saka-network` is missing. Create it with `docker network create saka-network` and attach the Postgres service, then start Postgres again.

`/api/health` returns 503. The app cannot open `DATABASE_URL`. Check the service name, the internal port `5432`, the password, and that the Postgres container is on `saka-network`:

```bash
docker network inspect saka-network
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
- `curl -fsS https://YOUR_DOMAIN/api/health` returns `{"status":"ok"}`.
- `/fa` and `/en` both return 200.
- The order desk at `/fa/studio` rejects a wrong password and accepts the production password.
