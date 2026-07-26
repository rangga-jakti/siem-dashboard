# Secure Log SIEM — Dashboard

A Next.js console for secure-log-siem — a dark, SOC-style frontend that
visualizes events and alerts instead of reading them as raw JSON in Swagger.

## Stack

Next.js 14 (App Router) + TypeScript + Tailwind CSS. No component library —
every element is hand-styled against a small design token system (see
app/globals.css) so the look isn't a generic admin template.

## Design

Dark console theme themed around the idea of continuous scanning — a thin
animated "radar sweep" line under the top bar signals the system is live.
IBM Plex Sans for UI chrome, IBM Plex Mono for data (IPs, timestamps, rule
names) so scannable technical values are visually distinct from prose.

## Running it

1. Make sure secure-log-siem (the backend) is running, e.g. at http://localhost:8001.
2. Copy the env file and point it at your backend:
   ```bash
   cp .env.local.example .env.local
   ```
3. Install and run:
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:3000, sign in with a user registered on the backend
   (POST /auth/register via Swagger, or the first user you created there).

## Pages

- `/` — overview: summary metrics, recent alerts, events-by-source breakdown,
  and a button to trigger the backend's IsolationForest anomaly scan on demand.
- `/alerts` — full alert list, filterable by severity, with resolve action.
- `/events` — raw event log, searchable by source IP.

## Notes

- Auth token is stored in localStorage and attached as a Bearer token on
  every API call. There's no token refresh — if it expires (default 60 min
  on the backend), sign in again.
- This is a portfolio/demo frontend, not hardened for production traffic —
  no rate limiting, no CSRF handling beyond what the backend already does.
