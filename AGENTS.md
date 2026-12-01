# Job Watcher - Agent Instructions

## Product scope
Job Watcher is a simple job-listing discovery app. Users choose:
- Job role / search keywords
- Country, city, or location
- Posting age (24 hours, 3 days, 7 days, or 30 days)

The app retrieves matching LinkedIn job listings and displays links. Both Easy Apply and standard job listings may appear.

Do NOT add application automation, auto-apply, resume generation, profile management, AI screening answers, accounts, notifications, or unrelated features unless explicitly requested.

## Architecture
- Frontend: React + Vite.
- Backend: Node.js + Express.
- Job sources live behind separate adapters in `server/sources/`.
- LinkedIn is the first source. Keep source-specific parsing out of route handlers.
- The frontend talks to the backend through `/api`.

## Data and accuracy
- Never invent jobs, companies, locations, posting dates, application types, or URLs.
- Preserve the original job URL and source.
- Deduplicate by canonical job URL or LinkedIn job ID.
- Treat LinkedIn guest search as an unstable external interface. Handle rate limits, blocking, malformed responses, and upstream changes gracefully.
- Do not attempt to bypass authentication, CAPTCHAs, access controls, or anti-bot protections.
- Clearly communicate when LinkedIn cannot be reached. Never display sample jobs as real results.
- Label a listing "Easy Apply" only when the source explicitly indicates it. Otherwise label it "Standard / external application" only when supported by source data; if unknown, use "Application type unavailable".

## Engineering rules
- Keep dependencies minimal and code readable.
- Validate and bound all user-supplied search parameters.
- Use environment variables for configurable server settings; never commit secrets.
- Add loading, empty, and error states.
- Keep the app responsive and accessible.
- Avoid destructive repository operations.
- Run available checks/builds before considering work complete.

## Git workflow
- The user explicitly prefers development directly on `main`.
- Commit finished, coherent changes to `main`; do not create feature branches unless asked.
- Update this file when project conventions materially change.
