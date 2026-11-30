# Flood Rescue Coordination Platform (MVP)

A decision-support prototype: citizens send rescue requests with a location; operators see requests on a map,
review geographic demand clusters (DBSCAN with Haversine distance), and confirm team assignments.
**Demo software with simulated data — not connected to any emergency service.**

## Run it

```bash
npm install
cp .env.example .env          # set DATABASE_URL, ADMIN_USER, ADMIN_PASSWORD
npx prisma migrate dev --name init
npm run db:seed               # fictional demo data (safe to re-run)
npm run dev                   # http://localhost:3000
npm test                      # DBSCAN, priority score and allocation tests
```

Needs Node 18.18+ and a PostgreSQL database.

## What's built (blueprint MVP)

| Area | Where |
|---|---|
| Citizen request form (GPS + map pin), status page | `src/app/citizen/*`, `components/RequestForm.jsx` |
| Operator overview, request table + status updates | `src/app/admin/page.js`, `admin/requests` |
| Live map with priority filters, clusters, team bases | `components/EmergencyMap.jsx`, `admin/map` |
| DBSCAN clustering (Haversine, km), isolated requests kept visible | `algorithms/dbscan.js`, `services/clusterService.js`, `admin/clusters` |
| Transparent priority score (0–100, weights visible) | `algorithms/priority.js` |
| Allocation suggestions + operator confirmation + override reason | `algorithms/allocation.js`, `admin/assignments`, `api/assignments` |
| REST API with server-side validation | `src/app/api/*` |

## Design decisions

- **Priority is computed on read**, not stored, so waiting time keeps raising it. Edit weights in `priority.js`.
- **Assignments are atomic**: a team is claimed with a conditional update inside a transaction, so it can't be
  double-booked; resolving a request frees its team.
- **Only VERIFIED requests are suggested for assignment** — an operator verifies first.
- **Colour is never the only signal**: map markers have tooltips/popups with text labels and a labelled legend.

## Known limits / next steps

- **Auth is a stand-in.** `src/middleware.js` protects `/admin` and operator APIs with HTTP Basic auth from env vars.
  Replace with Auth.js + CITIZEN/OPERATOR/ADMIN roles before real use (the `User` table from the blueprint is not added yet).
- Public `POST /api/requests` has no rate limiting or spam protection yet.
- Resource quantities are tracked but not yet decremented by assignments (needs a `ResourceTransaction` table).
- No team-management or reports pages yet (APIs for teams/resources exist).
- Straight-line distances only; no routing or flood-aware travel time.
- Contact details and locations are sensitive: add a retention policy and HTTPS before deploying.
- Not yet installed or run end-to-end: written without network access, so run `npm install` and
  `npm run build` first and fix anything the real toolchain flags.
