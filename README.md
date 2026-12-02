# SE Borehole Engineering — Multi-Page Website

A clean, production-grade, static multi-page HTML/CSS/JS website built for **SE Borehole Engineering** (`Accra-Taifa Market-Pentecost, Opposite Acasa Plus Ventures`).

## Pages Included
- `index.html` — Landing page with truck-mounted rig hero (`photo_2026-11-28_17-22-44.jpg`), 9-service overview, Drilling Machines & Tools for Sale showcase, Why SE Borehole pillars, featured case studies, field operations gallery teaser, and conversion band.
- `services.html` — Full 9-service breakdown (Detecting of Underground Water, Drilling, Pump Installation, Iron Treatment, Salt Treatment, Pure Water Machines, Commercial/Residential/Agricultural Water Treatment, General Plumbing, Water Storage & Overhead Tanks) + interactive **Borehole Specification & Capacity Estimator** linking specs directly into `booking.html`.
- `sales.html` — Full filterable catalog of **Drilling Machines, DTH Hammers, Button & Drag Bits, Drill Pipes, Hydraulics, Filters & Service Kits, and Rig Spares** with click-to-zoom lightbox and pre-filled inquiry links into `connect.html`.
- `our-work.html` — Filterable sector case studies (`Municipal`, `Commercial`, `Agricultural`, `Residential`) with technical completion log modals.
- `why-us.html` — Controlled 4-stage borehole delivery process, rig fleet specifications table, transparent cost drivers, and structural warranty guarantees.
- `media.html` — Filterable **Company Field Photography Gallery** with full-screen keyboard-accessible lightbox.
- `connect.html` — Direct dispatch channels (`0246992626` / `0556739208`, `seboreholehaulageservices@gmail.com`, `Accra-Taifa Market-Pentecost, Opposite Acasa Plus Ventures`), service coverage summary, validated **Request Quote / Inquiry Form** wired to FormSubmit + `mailto:` fallback, and expandable FAQ accordion.
- `booking.html` — Full interactive **Survey & Drilling Scheduler** supporting URL parameter prefill, live sticky summary sidebar, FormSubmit + `mailto:` dispatch, confirmation dossier, `.ics` calendar invite download, and print summary.

---

## 1. Contact & Dispatch Configuration
- **Phone:** `0246992626` / `0556739208`
- **Email:** `seboreholehaulageservices@gmail.com`
- **Location:** Accra-Taifa Market-Pentecost, Opposite Acasa Plus Ventures
- **Form Delivery:** Both `connect.html` (`#connect-inquiry-form`) and `booking.html` (`#booking-form`) submit to `https://formsubmit.co/ajax/seboreholehaulageservices@gmail.com` when served over HTTP/HTTPS (with an automatic `mailto:` fallback for offline/local `file://` preview). *Note: When deploying live, submit once and confirm the one-time FormSubmit activation link sent to `seboreholehaulageservices@gmail.com`.*

---

## 2. Local Image & Video Assets
- `assets/images/logo-se.png` — Global header, mobile drawer, and white-framed footer brand emblem
- `assets/images/photo_2026-11-28_17-22-44.jpg` — Home hero rig background & media gallery
- `assets/images/drilling1.jpg` – `assets/images/drilling7.jpg` — Truck-mounted drilling machines
- `assets/images/sales/` — Hammers, button bits, drag bits, drill rods, hydraulic motors, filters, and rig spares
- `assets/images/photo_2026-11-28_*.jpg`, `hero-rig.png`, `survey-geophysics.png`, `solar-station.png`, `yield-testing.png`, `drilling-action.png`, `fleet-yard.png` — Field operations, survey, yield testing, and wellhead photography
- `assets/videos/manifest.js` — Ready-to-enable manifest for future `.mp4` field reels

---

## 3. How to View Locally
Open `index.html` directly in your browser or serve the folder locally:
```powershell
python -m http.server 8080
```
Then visit `http://localhost:8080/index.html`.
