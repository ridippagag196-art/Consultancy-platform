# RAiOSH Engineering & Consultancy – web app

Next.js (App Router) + Tailwind + Leaflet. Six screens from the storyboard, restyled to the RAiOSH brand
(teal-blue #1A4B66, navy #0F2E40, gold #D9AE4E / #7A5C14 for gold text on white, Montserrat ExtraBold wordmark).

| Route | Screen |
|---|---|
| `/` | Home & services: hero, 8 service cards, how it works, client types |
| `/quote` | Enquiry & instant quote: service picker, map pin, village / mandal / survey no., area + unit, formats, live quote |
| `/projects` | Client project tracking: 6 stages, field team, activity log |
| `/projects/deliverables` | Map viewer with layer toggles + file downloads |
| `/field` | Field team mobile app: job, checklist, capture point (E/N/RL), photos, offline sync |
| `/admin` | Admin panel: KPIs, jobs filtered by status, assign crew, invoices |

## Run

```bash
npm install
npm run dev
```

## Still to do

- **Placeholders**: everything in `[BRACKETS]` (phone, email, address, names, dates). Rates and GST in
  `src/lib/data.ts` are demo numbers so the quote can calculate. Replace them before going live.
- **Database**: `db/schema.sql` is a starting Postgres schema. Enquiries are currently held in memory by
  `src/app/api/enquiries/route.ts`, and every other screen uses demo data.
- **Auth**: client portal, field app and admin are open. Add sign-in before real data goes in.
- **Files**: deliverable download buttons are not wired to storage yet.
- **Map tiles**: OpenStreetMap's public tile server, fine for a demo. Use a tile provider for production traffic.
