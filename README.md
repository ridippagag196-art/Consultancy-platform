# RAiOSH Engineering & Consultancy – web app

Next.js (App Router) + Tailwind + Leaflet + Postgres (Neon). Restyled to the RAiOSH brand
(teal-blue #1A4B66, navy #0F2E40, gold #D9AE4E / #7A5C14 for gold text on white, Montserrat ExtraBold wordmark).

| Route | Who | What |
|---|---|---|
| `/` | Public | Home & services |
| `/quote` | Public | Enquiry & instant quote. Saves the enquiry as job `RAI-0001…` and gives the client a private tracking link |
| `/projects` | Client | Find a project by reference + phone number |
| `/track/<token>` | Client | Live tracking: stage, crew, activity, points captured, invoices |
| `/projects/deliverables` | Public | Sample deliverables (map layers + file list) |
| `/admin` | Office (password) | Jobs by stage, change stage, assign crew, crews & PINs, invoices, rates, clients |
| `/admin/jobs/<ref>` | Office | Job detail: tracking link (copy / WhatsApp), updates, invoices, survey points + CSV |
| `/field` | Crew (PIN) | Assigned jobs, capture E/N/RL points offline, sync, mark field work complete |

## Configuration (Vercel → Settings → Environment Variables)

| Variable | Set by | Purpose |
|---|---|---|
| `RAIOSH_DB_DATABASE_URL` | Neon integration | Postgres connection (pooled). `DATABASE_URL` also works |
| `ADMIN_PASSWORD` | Owner | Office sign-in password |

Tables are created automatically on first request (`src/lib/schema.ts`). Crews A, B, C and Drone team are
seeded; set each crew's lead, phone and PIN in Admin → Field crews before the crew can sign in.

## Security notes

- Sessions: random token in an httpOnly cookie, only its SHA-256 stored in the database (office 7 days, crew 30 days).
- Crew PINs are salted scrypt hashes. Changing a PIN signs that crew out everywhere.
- Sign-in and project lookup allow 8 failures per 15 minutes per IP.
- Quote estimates are always recalculated on the server.
- Tracking links are unguessable (144-bit) and not indexed; office-only notes are never shown to clients.

## Run locally

```bash
npm install
DATABASE_URL=postgres://user:pass@localhost/raiosh ADMIN_PASSWORD=change-me npm run dev
```

## Still to do

- **Placeholders**: everything in `[BRACKETS]` (office phone, email, address). Rates and GST in
  `src/lib/data.ts` are demo numbers; replace them before going live.
- **Files**: site photos and deliverable uploads need a private Vercel Blob store.
- **Notifications**: SMS / WhatsApp / email to the client when the stage changes (currently the office sends the link via WhatsApp).
- **Map tiles**: OpenStreetMap's public tile server. Use a tile provider for production traffic.
