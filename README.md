# SE Borehole Engineering — Multi-Page Website

A clean, production-grade, static multi-page HTML/CSS/JS website built for **SE Borehole Engineering**, structured so the business owner can update copy, company photography, tools, and real field media cleanly.

## Pages Included
- `index.html` — Landing page with full-width rig hero (`drilling5.jpg`), 9-service overview, **Drilling Machines & Tools for Sale**, engineering pillars, featured case studies, company media teaser, and conversion band.
- `services.html` — Full 9-service breakdown (Detecting of Underground Water, Drilling, Pump Installation, Iron Treatment, Salt Treatment, Pure Water Machines, Commercial/Residential/Agricultural Water Treatment, General Plumbing, Water Storage & Overhead Tanks) + interactive **Borehole Specification & Capacity Estimator** linking specs directly into `booking.html`.
- `sales.html` — Filterable **Equipment & Tool Supply** catalogue showcasing all drilling trucks (`drilling1.jpg`–`drilling6.jpg`) plus hammers, button & drag bits, drill rods, hydraulic motors & pumps, genuine filters, and rig spares (`assets/images/sales/`).
- `our-work.html` — Filterable sector case studies (`Municipal`, `Commercial`, `Agricultural`, `Residential`) with technical completion log modals.
- `why-us.html` — Controlled turnkey delivery process, rig fleet specifications table, transparent cost drivers, and warranty guarantees.
- `media.html` — Dedicated **Field Photography Gallery** with category filters and expandable full-screen lightbox.
- `connect.html` — Direct dispatch channels, validated **Request Quote / Inquiry Form**, and expandable FAQ accordion.
- `booking.html` — Full interactive **Survey & Drilling Scheduler** supporting URL parameter prefill, live sticky summary sidebar, confirmation dossier, `.ics` calendar invite download, and print summary.

---

## 1. Customizing Company Branding & Contact Details
All shared navigation, telephone lines (`0246992626` / `0556739208`), email (`Seborholehaulage@gmail.com`), and office location (`Near Taifa Station`) live directly in the `<header>`, `<footer>`, and page sections of the HTML files.

---

## 2. Swapping Company Logo & Photos (`assets/images/`)
Overwrite any of the local files in `assets/images/` using the exact filenames below:

| Filename | Where Used |
| --- | --- |
| `assets/images/logo-se.png` | Global site header, mobile drawer, and footer brand logo |
| `assets/images/drilling5.jpg` | Home hero full-width drilling rig background, Machines for Sale, Our Work, Media Gallery |
| `assets/images/drilling1.jpg`–`drilling6.jpg` | Home Drilling Machines for Sale, Sales Catalogue & Media Gallery |
| `assets/images/hero-rig.png` | Our Work, Media Gallery |
| `assets/images/survey-geophysics.png` | Services siting, Our Work, Media Gallery |
| `assets/images/solar-station.png` | Home featured work, Services pumping, Our Work, Media Gallery |
| `assets/images/yield-testing.png` | Services testing, Our Work, Media Gallery |
| `assets/images/drilling-action.png` | Our Work, Media Gallery |

---

## 3. Adding Real Field Videos
Whenever real field `.mp4` videos are provided, they can be embedded cleanly in `media.html` and `index.html` using native `<video controls playsinline>` blocks.

---

## 4. Form Behavior & Direct Email Delivery
Both `connect.html` (`#connect-inquiry-form`) and `booking.html` (`#booking-form`) validate inputs, generate Reference IDs (`REQ-2026-XXXX` and `SEB-2026-XXXX`), export RFC-5545 `.ics` calendar invites, and send submissions straight to **`Seborholehaulage@gmail.com`**:
- **Live Hosting (`http://` / `https://`):** Submits automatically in the background via FormSubmit (`https://formsubmit.co/ajax/Seborholehaulage@gmail.com`). *Important: on the very first submission from your live domain, check `Seborholehaulage@gmail.com` once and click FormSubmit's confirmation link to activate instant delivery.*
- **Local File / Offline Preview:** Generates and triggers a pre-filled `mailto:Seborholehaulage@gmail.com` email with the complete booking/inquiry summary inside your default email client.
