# CareLink Hospital Information System (frontend)

Vite + React + Tailwind CSS. One login page for everyone: the email and password decide whether the **patient**, **doctor** or **admin** (administrator, finance staff, pharmacy staff) dashboard opens.
This app talks to the Spring Boot backend (`His_backend`). There is no demo data in the browser.

## Run

1. Start PostgreSQL and the backend (`.\mvnw spring-boot:run` in `His_backend`, port 8080).
2. In this folder:

       npm install
       npm run dev

3. Open http://localhost:5173

The API address is set in `.env`:

    VITE_API_URL=http://localhost:8080/api

## Accounts

* **Patients** create their own account on the *Create an account* page.
* **Doctors** and **finance / pharmacy staff** cannot sign up themselves. The administrator creates them
  under *Manage doctors* and *Manage staff*.
* The first administrator comes from the backend settings (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).

## How it works

* All data access is in `src/services/*` (axios client in `services/api.js`). `services/mappers.js`
  converts backend responses into the shapes the screens use.
* The login token is kept in `localStorage` (`his_token`) and sent as `Authorization: Bearer ...`.
  An expired token signs the user out automatically.
* A doctor can be booked only when present (not on leave), switched on for today and inside consultation hours.
  Time slots are loaded from the backend. A doctor who can't be booked shows "Doctor not available today".
* A doctor marks a visit *Consulted* or *No-show* (the appointment becomes *Cancelled*).
  A consulted visit creates a pending invoice for the finance desk.
* Doctors set their weekly consultation hours on the *Profile* page.
* The calendar (doctor sidebar) lets you pick a day; days with appointments have a dot.
* Notifications (bell) are built from live data and remember what you have read in this browser.

## Hosting

The site is two parts and both must be online:

1. **Backend + PostgreSQL** (Render, Railway, Fly.io, ...). The backend folder has a `Dockerfile`.
   Set these environment variables on the host:

       DB_HOST  DB_PORT  DB_NAME  DB_USERNAME  DB_PASSWORD     (your hosted PostgreSQL)
       JWT_SECRET            a long random text, 32+ characters
       CORS_ORIGINS          https://your-frontend-address   (no trailing slash)
       SEED_DEMO_DATA=false
       SEED_ADMIN_EMAIL  SEED_ADMIN_PASSWORD

2. **Frontend** (Netlify, Vercel or Cloudflare Pages). Set `VITE_API_URL` to the backend address,
   for example `https://his-backend.onrender.com/api`, then build with `npm run build` (output: `dist`).
   `public/_redirects` (Netlify / Cloudflare) and `vercel.json` (Vercel) make links such as `/login` work after a refresh.
   Use `https` for both parts: browsers block an https site from calling an http backend.

Home page contact details: fill `address` and `email` in `src/utils/constants.js` (`HOSPITAL`) and they appear in the Contact section.
