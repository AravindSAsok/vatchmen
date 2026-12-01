# Job Watcher

A small job-discovery app. Search by role, location, and posting timeframe, then open matching jobs on the source website.

**Current source:** LinkedIn  
**Current scope:** Search and list job links only. No auto-apply or application automation.

## Stack
- React + Vite
- Node.js + Express
- Cheerio for parsing LinkedIn's public job-search HTML

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal (usually http://localhost:5173). The API runs on http://localhost:3001.

For a production frontend build:

```bash
npm run build
npm start
```

## Search filters
- Role / keywords
- Location / country
- Posted within: 24 hours, 3 days, 7 days, or 30 days

## Important LinkedIn limitation
The first adapter uses LinkedIn's public guest job-search HTML endpoint. This is not an official public developer API and may be rate-limited, blocked, or changed by LinkedIn. The app does not bypass sign-in, CAPTCHAs, or access controls. If LinkedIn blocks a request, the app reports an error rather than fabricating results.

Application type is only marked Easy Apply when the source explicitly exposes that label. Otherwise the listing is marked as not explicitly identified.

## Adding another source
Add a new adapter under `server/sources/`, normalize its output to the job shape used by the LinkedIn adapter, and expose it through the search API. Keep each source isolated.

See [AGENTS.md](./AGENTS.md) for project instructions.
