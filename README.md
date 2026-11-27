# ReadVault

ReadVault is a private library for the articles you save to read. Import your browser bookmarks, keep each article's text to read later, organise articles in collections and tags, find them again, and export everything as JSON.

It runs locally: a Go API, PostgreSQL in Docker and a Next.js web app. It needs no AI keys and no Medium credentials.

## Features

- **Import bookmarks** from a browser export (Chrome, Firefox, Safari, Edge) with a preview first, or add one or several links at once. Collections and tags are suggested from the bookmark folders and can be changed before importing. Importing the same file again adds nothing twice.
- **Saved text**: each article's text is downloaded as Markdown with its images, in the background after an import or one by one. Medium articles that Medium refuses are read from a mirror, and any other page that answers with an error, without text or with a paid preview is read from its archived copy; the article page also offers **Try another copy** by hand. When a download fails, upload the page saved from your browser (HTML) or a Markdown file instead.
- **Reading**: an article page shows the saved text with a table of contents and a reading progress bar. Reaching the end of the text marks the article read; **Mark as read** and **Mark as unread** do it by hand, and the library shows only the unread or the read articles.
- **Collections**: nine to start with, which you can rename, delete or add to. Each collection gets an icon and a colour from its name. An article is in one collection at most.
- **Tags**: any number per article, shown with the logo of the technology they name or an icon for their subject.
- **Suggestions**: an article page suggests a collection and tags from its content, among your own.
- **Search** from the header on every page (press `/`): by title, address or tag, `:name` to search one collection, `:read` or `:unread` for only read or unread articles, `-word` to leave a word out, `"exact words"` for a phrase. Results can be filtered by collection, tag and saved text, and ordered.
- **Front page**: your collections as folders with their latest articles, the articles added last and your tags.
- **Clean up**: delete one article for good (on a phone, swipe it to the left in a list and tap **Delete**; swipe it to the right to mark it read or unread; swiping it most of the way across does it without the tap), or free space by deleting the saved text of one article, of one collection or of every article (the articles stay).
- **Notifications**: a bell in the header shows the texts still downloading, the articles without a text yet (with **Download all**) and the downloads that failed.
- **Install as an app** on a computer or a phone from the browser, with its own window and icon (see [Install as an app](#install-as-an-app)).
- **Backup and restore**: export everything as JSON and import that file to bring back lost articles and collections; back up the whole database, saved texts included, with `pg_dump`.

## Quick start

You need:

- Go 1.27 or later
- [Colima](https://github.com/abiosoft/colima) with Docker Compose, only for PostgreSQL:

  ```bash
  brew install colima docker docker-compose
  colima start               # once after each restart of the computer
  ```
- Node.js 22 or later, with npm

Compose runs PostgreSQL 17. To use your own server instead (PostgreSQL 15 or later, no Docker needed), set `DATABASE_URL` in `.env` to point at it and add `DB=external` to the database commands: `make start DB=external`, `make dev DB=external`, `make migrate DB=external`, `make test-integration DB=external`. The web app and the API work the same either way.

Then:

```bash
make start                  # Postgres, migrations, build, then the app on http://localhost:3001
```

This is how to use ReadVault day to day. It builds the API and the web app and runs them as in production: faster pages and no Next.js development tools. Each run builds again, so it takes a minute to start; Ctrl+C stops both.

Open http://localhost:3001, choose **Add articles** and import a bookmarks file. To try it without your own export, import `fixtures/bookmarks.html`.

To work on the code, run `make dev` instead: the API runs from source and the web app reloads on every change, with Next.js's development tools.

The first `make` run creates `.env` with a random database password; edit it to change ports or limits (`.env.example` lists every variable). `make dev` checks that Node.js 22 or later comes first on `PATH`, installs the web app's dependencies the first time and again whenever `apps/web/package-lock.json` changes (for example after a pull that adds one), and stops everything with Ctrl+C. `make start` does the same. Go downloads the API's modules on its own the first time it runs. If no Docker engine is running, `make` says so and stops. Postgres keeps running in Docker; stop it with `make db-down`. The data stays in the `db-data` volume, inside Colima's virtual machine: `colima stop` keeps it, `colima delete` deletes it.

### Start it at login

To have ReadVault running without a terminal, install it as a macOS LaunchAgent:

```bash
make agent-install          # build, then start the app now and at every login
make build && make agent-restart   # after pulling new code
make agent-uninstall        # stop it and remove the agent
```

The agent (`com.readvault.app`, managed by `deploy/launchd/agent.sh`) starts Colima when it is down, then runs `make serve`: Postgres, pending migrations and the already built API and web app, without building again. If the API or the web app stops, the other is stopped too and launchd starts both again. Its output goes to `~/Library/Logs/readvault.log`. The log is checked every minute; once it passes 10 MB it is copied to `readvault.log.1` and emptied, so it never holds much more than that. The agent finds Node, Docker and Colima on the `PATH` that `make agent-install` ran with plus your login shell's, so run it from a terminal where they work.

When another program holds `127.0.0.1:8080`, give the API's IPv6 address so the web app reaches the right server: `make agent-install API_ORIGIN='http://[::1]:8080'`. The agent keeps an `API_ORIGIN` only when it is given on that command line; otherwise `.env` decides. The web app reads it when it starts, not when it is built, so `make build && make agent-restart` keeps it; to change it, run `make agent-install` again.

### Install as an app

ReadVault can be installed from the browser and then opens in its own window, with its icon in the dock, start menu or home screen. Browsers offer this only on `http://localhost` or over HTTPS, so on another device open it through an HTTPS address (for example one from `tailscale serve`), not `http://<ip>:3001`.

- **Chrome, Edge or Brave on a computer**: the install icon at the right of the address bar, or the menu's **Install ReadVault**.
- **Android (Chrome)**: menu ⋮ → **Add to Home screen** → **Install**.
- **iPhone or iPad (Safari)**: Share → **Add to Home Screen**.

The installed app is the same site: it needs `make start` or the LaunchAgent running and shows the same library.

### Design proposals

In the header, the **Design** menu next to the bell switches the app's look in place. The choice is kept in that browser (the `rv-design` cookie); every design has the same library and the same functions:

| Design | What changes |
|---|---|
| Aurora | The default: collections first, under a sweep of light |
| Poster | Bold type and blocks of color |
| Riso | A risograph print in spot inks, one per collection |
| Focus | Unread first, in one calm column under a reading lamp |

Each design's styles live in `apps/web/src/app/designs/<name>/`, scoped to its `data-design` or `data-layout`, and the list is in `apps/web/src/config/design.ts`.

## Commands

| Command | What it does |
|---|---|
| `make start` | Starts Postgres, applies migrations, builds, and runs the compiled API and the built web app, as in production |
| `make dev` | Starts Postgres, applies migrations, runs the API from source and the web app in development mode, for working on the code |
| `make migrate` | Applies pending migrations |
| `make migrate-down` | Rolls back the last migration |
| `make test` | Runs the unit tests and the tests of the scripts in `deploy` (no database needed) |
| `make test-integration` | Runs the integration tests against the Compose Postgres |
| `make lint` | Checks Go formatting, runs `go vet` (and golangci-lint when installed), typechecks the web app |
| `make serve` | Starts Postgres, applies migrations and runs the app built by `make build`, without building again |
| `make agent-install` | Builds, then starts the app now and at every login with a LaunchAgent; log in `~/Library/Logs/readvault.log` |
| `make agent-restart` / `make agent-uninstall` | Restarts the LaunchAgent's app, or stops it and removes the agent |
| `make build` | Builds `services/api/bin/api`, `services/api/bin/migrate` and the production web app |
| `make db-up` / `make db-down` | Starts or stops Postgres |
| `make docker-check` | Checks that Colima is running; `make db-up` runs it first |
| `make db-external` | With `DB=external`: checks that `DATABASE_URL` is set, in place of starting the compose Postgres |
| `make web-install` | Reinstalls the web app's dependencies from the lockfile |

## Configuration

Everything is configured with environment variables. `make` reads them from `.env` (or the file named by `ENV_FILE`); `.env` is not committed.

| Variable | Used by | Default | Meaning |
|---|---|---|---|
| `POSTGRES_USER` | Compose | `readvault` | Database user |
| `POSTGRES_PASSWORD` | Compose | none, required | Database password |
| `POSTGRES_DB` | Compose | `readvault` | Database name |
| `POSTGRES_PORT` | Compose | `5432` | Port on 127.0.0.1 where Postgres is published |
| `DATABASE_URL` | API, migrate | none, required | For example `postgres://readvault:<password>@localhost:5432/readvault?sslmode=disable` |
| `HTTP_ADDR` | API | `:8080` | Address the API listens on |
| `LOG_LEVEL` | API | `info` | `debug`, `info`, `warn` or `error`; logs are JSON on stdout |
| `MAX_UPLOAD_BYTES` | API | `10485760` | Largest bookmarks file accepted (10 MiB) |
| `MAX_IMPORT_RECORDS` | API | `20000` | Most bookmarks accepted in one file |
| `MAX_ARTICLE_BYTES` | API | `5242880` | Largest article page or Markdown file uploaded or downloaded (5 MiB) |
| `ARTICLE_MIRROR_URL` | API | `https://freedium-mirror.cfd/` | Reading mirror for Medium articles, tried when Medium answers with an HTTP error (such as 403), a page without text or a paid preview, as a prefix put before the article's address (a missing final `/` after the host is added). Only the articles it reads go to it: medium.com, its subdomains and publications on their own domain that Medium serves (recognised by Medium's addresses in DNS), and the New York Times (The Athletic included), Washington Post, Economist, Bloomberg, Reuters and Quora. An error page from the mirror does not count as a copy. `off` turns it off |
| `ARTICLE_ARCHIVE_URL` | API | `https://web.archive.org/web/2id_/` | Archive of web pages (the Wayback Machine), tried after the mirror for any article whose site answered with an HTTP error, a page without text or a paid preview, as a prefix put before the article's address. Addresses that did not resolve or answer are never sent to it. `off` turns it off |
| `DOWNLOAD_WORKERS` | API | `2` | How many article texts are downloaded at once in the background after an import (0 to 16); `0` turns background downloads off |
| `API_ORIGIN` | Web app | `http://127.0.0.1:8080` | Where the web app's server reaches the API. Read at runtime. Set it when the API is not on port 8080 |
| `TEST_DATABASE_URL` | Integration tests | `DATABASE_URL` | A server where the tests may create and drop throwaway databases |

The defaults are for local development. In production, pass the variables from your platform's secret store instead of a `.env` file, use a dedicated database user and enable TLS on the database connection (`sslmode=require` or stronger). The API has no authentication yet, so it must not be exposed beyond your machine.

## How it fits together

```text
browser ──> apps/web (Next.js, :3001) ──/api/*──> services/api (Go, :8080) ──> Postgres (Docker)
```

- `services/api`: the Go API, a modular monolith with a hexagonal layout. Each module (`internal/importing`, `internal/library`, `internal/content` for saved texts and downloads, `internal/tag`) holds its domain and ports, and its own adapters below it: `http` (driving), `postgres` (driven) and, for content, `fetch` (article downloads). Domain packages import no adapter. What the adapters share lives in `internal/platform`: `httpapi` (router, health checks, middleware, JSON errors, uploads) and `postgres` (pool, migrations). `cmd/api` wires the modules together. The modules share one database schema. Migrations are in `services/api/migrations` and are embedded in the binaries.
- `apps/web`: the web app. Server components read the API directly. The browser goes through the `/api/*` route handler, so there is a single origin. Brand settings are in `apps/web/src/config/brand.ts`.
- `deploy/compose.yaml`: Postgres for local development.
- `fixtures/bookmarks.html`: a sample export with nested folders, tags, tracking parameters, a duplicate, Unicode titles and entries that cannot be imported.
- `docs/api.md`: every endpoint, its request and response, and the export format.

Until accounts exist, everything belongs to a fixed development owner created by the first migration.

## How imports behave

- The file is checked first. The preview shows what is new, what is already saved, what repeats inside the file and what cannot be imported, and nothing is written yet.
- The preview suggests a collection for each bookmark, its first folder below the browser's own folders (such as "Bookmarks bar"), and the tags saved in the file. Rename or drop a suggested collection, or change the collection and tags of a single bookmark, before importing. Missing collections are created; a name you already use reuses that collection.
- Uploaded files are never stored. Confirming the import uploads the file again, with your changes.
- Two bookmarks are the same article when their canonical URL matches: same address, ignoring the host's case, the `#fragment` and known tracking parameters such as `utm_*` and `fbclid`.
- Importing the same file again creates nothing new. Titles you edited are kept. Missing titles, folders, dates and collections are filled in; an article already in a collection stays there. Tags are only ever added, and never to an article whose tags you edited.
- Only `http` and `https` addresses are imported. `javascript:`, `file:` and others are reported and skipped.

## Organizing the library

- **Front page**: the ReadVault name in the header goes back to it. It shows your collections as folders with their latest articles, the most recently added articles and your tags. The folders gather in from a veil of sparks as the page opens, and entries fade in as you scroll (both are off when your system asks for reduced motion).
- **Library**: **Library** in the header lists every article at `/articles`. Its filters go in the address, as in the API's `GET /api/articles` (for example `/articles?collection=backend&q=kafka`); the old `/?view=all` and `/?collection=…` addresses redirect there. Opening a collection lists its articles, with the other collections in its header. Search results can be ordered and narrowed with the **Collections** and **Tags** panels beside them.
- **Search**: the search box is in the page header on every page; press `/` to jump to it. On a collection it searches that collection. Type `:` and a collection's name to search in it (pick it from the list with the arrow keys and Enter), `:read` or `:unread` to see only read or unread articles, `-word` to leave out articles with a word, and `"exact words"` to match a phrase.
- **Collections**: a collection groups articles; each article is in one collection at most and keeps its tags. The library starts with nine collections: AI and tools, Architecture and system design, Backend, Data engineering, Databases and SQL, DevOps, cloud and Linux, Frontend and visualization, Machine learning and analytics, Streaming and Kafka. Create, rename and delete collections on the **Collections** page, and pick an article's collection on its page. Deleting a collection keeps its articles.
- **Icons and colours**: each collection gets an icon and a colour picked from the words of its name. Each tag shows the logo of the technology it names (from [Simple Icons](https://simpleicons.org), CC0 data; the marks belong to their owners), or else an icon for its subject.
- **Deleting an article**: **Delete article** on its page deletes it for good, with its tags and saved text, after a confirmation.
- **Adding articles**: one or several links (pasted together, separated by spaces or new lines; the button reads **Add links** when there are several), or a bookmarks file, on the **Add articles** page. A link is saved under its address, and takes the page's own title once its text is downloaded (a title you edited is kept). A single link has its text downloaded right after it is saved and opens its article. Several links, and the articles of a bookmarks file that have no text yet, are downloaded in the background, a few at a time, and keep downloading if you close the page. If a download fails, the link is still saved and its page offers to try again. A link to a PDF keeps the PDF: its page shows it in the browser's viewer, with **Open PDF** and **Download PDF**. A Medium article that Medium refuses (such as a 403) or shows only as a paid preview is read from Freedium instead, and so are articles of the New York Times, The Athletic, Washington Post, Economist, Bloomberg, Reuters and Quora; set `ARTICLE_MIRROR_URL` to change the mirror or to `off`. Other sites that refuse the download or show a paid preview are read from their archived copy (`ARTICLE_ARCHIVE_URL`).
- **Article page**: the saved text with a table of contents built from its headings (two or more) and a thin bar at the top that fills as you read. Scrolling to the end of the text marks the article read, once per visit; **Mark as unread** undoes it, and the article is then not marked again until you open it another time. **Mark as read** marks it by hand, for example a text short enough to fit on the screen, which is never marked on its own. Read articles say **Read** in the lists, and **All**, **Unread** and **Read** above the list show every article or only one kind (`/articles?read=false` lists the unread ones). It also suggests a collection and up to five tags from its content: its title, the words of its address and its saved text. Only your own collections and tags are suggested; the collection comes from the most similar articles in your library, and the tags are ones named in the article or carried by similar articles. Click a suggestion to put it in the form; nothing changes until you save.
- **Card designs**: alternative designs for the collection cards, to compare, are at `/lab/shelves`.

## Article text

Each article can keep its text as Markdown, with the images of its body, for reading later. On the article page, **Download text** fetches it from the article's address; **Upload page** takes an HTML page you saved from your browser, or a Markdown file. When a download fails or saves only a paid preview, the library marks the article and its page shows a warning with a link to open the page on archive.org, so you can save it from your browser and upload it; **Try another copy**, shown only then, asks the mirror and the archive again and keeps the text you had if neither has it. Once an article has its whole text, its page folds the editor (title, tags and collection) and the controls that replace the text; open them to change anything. The bell at the top right of every page tells how the texts are doing: how many are still downloading in the background, how many articles have no text yet (with **Download all**, which queues them), and how many downloads failed, listed under **See them** (`/articles?text=failed`). A red count on the bell is the number of failures; a dot means texts are waiting. Only the bell shows them. To free space, the article page deletes its own text (**Delete text**, under **Replace or delete the text**), and the **Collections** page deletes the saved texts of every article (**Delete all saved texts**) or of one collection (**Delete texts**); the articles stay, and their texts can be downloaded again. Downloads only reach public addresses on ports 80 and 443. See `docs/api.md` for the details.

## Backup and restore

The database is the source of truth. Back it up with `pg_dump` from the Compose service:

```bash
docker compose -f deploy/compose.yaml --env-file .env exec -T db \
  sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom' > readvault-$(date +%Y%m%d).dump
```

Restore it into an empty database. This replaces what is there, so take a backup first:

```bash
make db-up
docker compose -f deploy/compose.yaml --env-file .env exec -T db \
  sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' < readvault-20261108.dump
make migrate   # applies any migration newer than the backup
```

Check the restore by opening the library, or with `curl http://localhost:8080/readyz`.

The JSON export (**Export JSON** in the web app, or `GET /api/export`) is a readable backup of your articles: their addresses, titles, tags, collections, bookmark dates and when you read them. To restore from it, import the file on the **Add articles** page like a bookmarks file. Articles missing from the library come back, a deleted collection is created again and its articles go back into it, and tags are added; nothing is duplicated and nothing you changed since is overwritten. Restored articles come back read if they were; articles still in the library keep their own read state. Restored articles download their text again in the background. The export does not hold the saved texts and images, nor collections without articles; the database backup above keeps everything.

## Troubleshooting

| Problem | Fix |
|---|---|
| `set POSTGRES_PASSWORD in .env` | Add `POSTGRES_PASSWORD` to `.env`, or delete `.env` so `make` creates a new one. Compose refuses to start Postgres without a password |
| `Node.js 22 or later is required` | An older `node` comes first on `PATH`. Put Node 22 first, for example `export PATH="$HOME/.local/node/bin:$PATH"` in your shell profile |
| `No Docker engine is running` | Run `colima start` |
| `make db-up` waits forever | Check `docker compose -f deploy/compose.yaml --env-file .env logs db` |
| `port is already allocated` on 5432 | Another Postgres is running. Set `POSTGRES_PORT=55432` in `.env` and use the same port in `DATABASE_URL` |
| `address already in use` on 8080 | Set `HTTP_ADDR=:8081` and `API_ORIGIN=http://127.0.0.1:8081` in `.env` |
| The library says the API is not reachable | The API is not running or `API_ORIGIN` points elsewhere. Check `curl http://localhost:8080/readyz` |
| `/readyz` answers `unavailable` | The API cannot reach Postgres. Check `DATABASE_URL` and `make db-up` |
| `password authentication failed` | The volume was created with another password. Use that password, or remove the volume with `docker compose -f deploy/compose.yaml --env-file .env down -v`. This deletes all data |
| `npm: command not found` | Install Node.js 22 or later and make sure it is on `PATH` |
| The import says the file is too large | Raise `MAX_UPLOAD_BYTES`, or export a smaller bookmarks folder |
| Integration tests fail with `TEST_DATABASE_URL (or DATABASE_URL) must be set` | Run them with `make test-integration`, which reads `.env`, or set `TEST_DATABASE_URL` to a database whose user may create databases |

## License

ReadVault is source-available under the [PolyForm Noncommercial License 1.0.0](LICENSE.md): you may use, change and share it for any noncommercial purpose, such as personal use, study, research or a hobby, and charities, schools and public bodies may use it too. Selling it or using it to make money is not allowed without the author's permission. Brand logos on tags come from [Simple Icons](https://simpleicons.org) (CC0 data); the marks belong to their owners.
