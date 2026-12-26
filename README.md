# KNR Travels and Cab Service, Srisailam Project — Website + Admin Panel

Built by Lichi Digital.
Node.js + Express + EJS + SQLite, server-rendered with a deep forest green, temple saffron, and warm cream theme.

## Run locally
```bash
npm install
npm start
```
Default port is `3000` (override with `PORT=3017 node server.js`):
- Public website: `http://localhost:3000`
- Admin panel: `http://localhost:3000/admin`

Default admin login: **`admin`** / **`knr@12345`**.
Change it immediately in **Admin → Change Password**, or set `ADMIN_USER` and `ADMIN_PASSWORD` environment variables before the first run.

## Features
**Public website** — built around Srisailam Project (`518101`) as the starting point:
- **Home:** Custom Srisailam SVG hero with Call, WhatsApp and Book actions, quick-quote trip planner, tour packages, services, Explore Srisailam, fleet categories, how it works, about section, auto-hiding gallery and reviews sections, and LocalBusiness JSON-LD.
- **Tour Packages (`/tours`):** Srisailam Local Darshan & Sightseeing, Srisailam Dam & Nallamala Day Trip, Mahanandi & Ahobilam, Yaganti & Belum Caves, Mantralayam, Tirupati Darshan, and Srisailam to Hyderabad Drop (admin supports up to 50+ tours).
- **Explore Srisailam (`/explore-srisailam`):** 9 places in and around Srisailam with approximate distances, durations, tips, and category filters (Temple / Nature / Heritage).
- **Fleet (`/fleet`):** Generic vehicle categories (Sedan, SUV, Tempo Traveller) with "Call to check availability" and "Call for fare" until confirmed.
- **Services (`/services`):** Local sightseeing cabs, temple darshan trips, outstation cabs, Hyderabad airport & city transfers, Markapur Road railway station pickup & drop, and group travel.
- **Gallery (`/gallery`):** Category-filtered photo gallery (hidden on Home while empty; photos uploaded in Admin appear automatically).
- **Book / Contact (`/book`, `/contact`):** Trip booking and enquiry form with Nallamala forest ghat night-restriction reminder, plus embedded map at `16.0735158, 78.8734198`.
- **SEO & Analytics:** Unique titles/meta descriptions, `/sitemap.xml`, `/robots.txt`, LocalBusiness JSON-LD, and optional Google Analytics ID in Website Content.

**Admin panel (`/admin`)**
- Dashboard with request pipeline and upcoming trips
- Bookings & Enquiries management, phone/walk-in booking entry, driver/vehicle assignment, one-tap WhatsApp messages, and CSV export (`/admin/bookings.csv`)
- Content management for Tour Packages, Explore Srisailam, Fleet, Services, Gallery, Gallery Categories, Reviews, and Website Content
- Change Password

## Confirm with the client before going live
- Exact fleet vehicle types, seat counts, AC/non-AC availability, models, and features
- Fares / per-km rates / tour package pricing (currently shows "Call for fare")
- Real vehicle and team photos to upload in Admin → Fleet / Gallery / Website Content
- Office / booking hours, email address, and any social media links (currently hidden)
- Preferred Nallamala forest ghat road cutoff guidance for night departures
- Google Analytics Measurement ID (optional, in Admin → Website Content)
