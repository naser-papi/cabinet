# طاها دکور (Taha Decor)

A mobile-first site for a Tehran cabinet workshop. Persian is the default. English lives beside it. Long copy is Markdown. Orders are saved in PostgreSQL.

## Run it

```bash
npm install
npm run db:push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `/` redirects to `/fa`.

Orders use the Postgres already installed on this machine: user `postgres`, port **5433**, database `saka`. Put that connection string in `.env` (see `.env.example`). Port 5432 is a different local server and does not use this password.

Production deployment is described in [DEPLOYMENT.md](DEPLOYMENT.md). `docker-compose.dev.yml` starts a local development database. The VPS uses the root `docker-compose.yml`.

Copy `.env.example` to `.env` if you do not have one. The order desk password is `ADMIN_PASSWORD` (the example value is `change-me`).

## Languages

UI labels live in `messages/fa.json` and `messages/en.json`. Pages, styles, projects, notes, and the journal live in `content/fa` and `content/en` as Markdown with the same slugs. The language switch keeps the page you are on. Persian sets `dir="rtl"`.

To add a project, create the same slug in both locales, for example `content/fa/projects/my-kitchen.md` and `content/en/projects/my-kitchen.md`, and point `cover` at a file in `public/images`.

## Replace the photographs

Photos are Unsplash stand-ins. Replace the file and keep the name. The site reads the path, not the picture itself.

| File | Used for |
| --- | --- |
| `public/images/hero.jpg` | Home hero |
| `public/images/workshop.jpg` | About |
| `public/images/styles/*.jpg` | Style pages |
| `public/images/projects/*.jpg` | Gallery |
| `public/images/journal/*.jpg` | Notes |

Phone, address, and hours are in `content/fa/site.md` and `content/en/site.md`. The sample numbers are placeholders.

## Orders

`/fa/order` writes a `CabinetOrder` row and shows a reference like `TAHA-7K2Q`. `/fa/studio` lists them after the admin password. It is not linked in the main menu.
