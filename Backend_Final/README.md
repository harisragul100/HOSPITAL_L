# Hospital Information System - Backend

Spring Boot 4.2 · Java 25 (runs on JDK 26 too) · PostgreSQL · JWT login · 3 roles: **PATIENT, DOCTOR, ADMIN**

---

## 1. Prepare PostgreSQL in pgAdmin (one time)

1. Open **pgAdmin 4** → expand **Servers** → **PostgreSQL** (enter the `postgres` password you chose when installing).
2. Create the application user: right-click **Login/Group Roles → Create → Login/Group Role…**
   * General tab → Name: `his_user`
   * Definition tab → Password: `his_password`
   * Privileges tab → switch **Can login?** to Yes → **Save**
3. Create the database: right-click **Databases → Create → Database…**
   * Database: `his_db`   Owner: `his_user` → **Save**

**Prefer SQL?** Select the server → **Tools → Query Tool**, then run these **one at a time**
(highlight one statement, press F5). `CREATE DATABASE` fails if both are run together as one script:

```sql
CREATE USER his_user WITH PASSWORD 'his_password';
```
```sql
CREATE DATABASE his_db OWNER his_user;
```

You do **not** create tables by hand. Hibernate creates them the first time the app starts.
Afterwards: pgAdmin → `his_db` → Schemas → public → Tables → right-click → **Refresh**.

Using a different user/password/port? Edit `src/main/resources/application.properties`, or set environment
variables `DB_HOST DB_PORT DB_NAME DB_USERNAME DB_PASSWORD` (PowerShell: `$env:DB_PASSWORD="yourpass"`).

## 2. Run

```powershell
cd His_backend
java --version          # 25 or 26 is fine
.\mvnw spring-boot:run
```
API: `http://localhost:8080`  ·  health check: `http://localhost:8080/api/health`

Run the unit tests: `.\mvnw test` (the slot calculator test needs no database).

## 3. Accounts created on first start

| Role | Email | Password |
|---|---|---|
| ADMIN (MANAGER) | `admin@his.local` | `Admin@123` |
| ADMIN (FINANCE) | `finance@his.local` | `Staff@12345` |
| ADMIN (PHARMACY) | `pharmacy@his.local` | `Staff@12345` |
| DOCTOR | `dr.priya@his.local`, `dr.arun@his.local`, `dr.meena@his.local` | `Doctor@123` |
| PATIENT | `patient@his.local` | `Patient@123` |

Demo doctors work Mon-Sat 09:00-13:00 with 30-minute slots.
For real use: set `SEED_DEMO_DATA=false`, change the admin password, set a long random `JWT_SECRET`.

## 4. Quick test (PowerShell)

```powershell
$r = Invoke-RestMethod -Uri http://localhost:8080/api/auth/login -Method Post -ContentType 'application/json' `
     -Body '{"email":"patient@his.local","password":"Patient@123","role":"PATIENT"}'
$h = @{ Authorization = "Bearer $($r.token)" }
Invoke-RestMethod http://localhost:8080/api/patient/doctors -Headers $h
```

## 5. API

Send `Authorization: Bearer <token>` on everything except login/register.

### Auth (public)
| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/login` | `{email, password}` (role is optional and not needed: the account decides the dashboard) → `{token, tokenType, expiresInSeconds, user{id,name,email,role,staffType,profileId}}`. If `role` is sent and does not match the account → 403 `WRONG_PORTAL` |
| POST | `/api/auth/register` | Patients only: `{name,email,password(8+),phone,age,gender?,address?}` |
| GET | `/api/auth/me` | Current user (restore a session from a saved token) |

### Patient (`ROLE_PATIENT`)
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/patient/doctors?specialization=` | Doctors, each with `availableToday` and `message` ("Doctor not available today") |
| GET | `/api/patient/doctors/{id}/slots?date=YYYY-MM-DD` | Free / taken slots, or `available:false` + message |
| POST | `/api/patient/appointments` | `{doctorId,date,startTime,reason?}` - fixed if the doctor is available, else 409 `DOCTOR_UNAVAILABLE` |
| GET | `/api/patient/appointments` | My appointments |
| PATCH | `/api/patient/appointments/{id}/cancel` | Cancel a BOOKED appointment |
| PUT | `/api/patient/me` | Update profile `{name,phone,age,gender,address}` |
| GET | `/api/patient/prescriptions` | My prescriptions (only mine) |
| GET | `/api/patient/prescriptions/{id}` | One prescription |

### Doctor (`ROLE_DOCTOR`)
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/doctor/appointments/today` | Today's appointments in time order + counts (booked / consulted / cancelled) |
| GET | `/api/doctor/appointments?date=` | Same for another date |
| PATCH | `/api/doctor/appointments/{id}/consulted` | BOOKED → **CONSULTED** |
| PATCH | `/api/doctor/appointments/{id}/no-show` | BOOKED → **CANCELLED** (patient did not show up; only after the slot has started) |
| POST | `/api/doctor/appointments/{id}/prescription` | `{diagnosis,notes?,items:[{medicineName,dosage?,frequency?,duration?}]}` - also marks the appointment CONSULTED |
| GET | `/api/doctor/appointments/{id}/prescription` | View it again |
| GET | `/api/doctor/appointments/all`, `/api/doctor/prescriptions` | Full history |
| GET/PUT/DELETE | `/api/doctor/schedule`, `/api/doctor/schedule/{DAY}` | Weekly working hours |
| GET/POST/DELETE | `/api/doctor/leave`, `/api/doctor/leave/{id}` | Leave. Applying leave cancels still-BOOKED appointments in that period |

### Admin (`ROLE_ADMIN`: finance, pharmacy, manager)
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/admin/summary` | Dashboard counts |
| GET | `/api/admin/doctors/status?date=` | Every doctor: `status` = **PRESENT** or **ON_LEAVE**, plus leave dates/reason and today's appointment count |
| GET | `/api/admin/doctors` | Doctors with fee, experience, attendance, booking status |
| PUT | `/api/admin/doctors/{id}/attendance` | `{status: PRESENT \| ON_LEAVE}` for today |
| GET | `/api/admin/appointments?date=` | All doctors' appointments for a day |
| GET/PATCH | `/api/admin/finance/invoices`, `/{id}/paid` | MANAGER or FINANCE: bills (created when a visit is consulted) |
| GET/POST/PATCH | `/api/admin/pharmacy/medicines`, `/{id}/stock` | MANAGER or PHARMACY: medicine stock |
| POST | `/api/admin/doctors` | MANAGER only: create a doctor `{name,email,password,specialization,fee,experience,schedule?}` |
| DELETE | `/api/admin/staff/{userId}` | MANAGER only: remove finance / pharmacy staff |
| GET/POST | `/api/admin/staff` | MANAGER only: list / create FINANCE or PHARMACY staff |
| PATCH | `/api/admin/users/{id}/active` | MANAGER only: `{active:true/false}` enable/disable an account |

### Error format
```json
{ "status": 409, "code": "DOCTOR_UNAVAILABLE", "message": "Doctor not available today",
  "path": "/api/patient/appointments", "fieldErrors": {} }
```
Show `message` to the user and use `code` for logic. Main codes: `INVALID_CREDENTIALS`, `WRONG_PORTAL`,
`DOCTOR_UNAVAILABLE`, `SLOT_TAKEN`, `INVALID_SLOT`, `SLOT_PASSED`, `PAST_DATE`, `TOO_FAR_AHEAD`,
`VALIDATION_FAILED` (see `fieldErrors`), `INVALID_STATUS`, `PRESCRIPTION_EXISTS`.

## 6. Connecting the React frontend

* After login, save `token` and `user.role`, then route: `PATIENT → /patient`, `DOCTOR → /doctor`, `ADMIN → /admin`.
* Use `user.staffType` (`MANAGER | FINANCE | PHARMACY`) to choose which admin menus to show.
* There is one login page. Do not send `role`: the response's `user.role` decides which dashboard opens.
* The API allows these origins: `http://localhost:5173`, `http://localhost:3000`, `https://harisragul100.github.io`
  (change with `CORS_ORIGINS`).
* GitHub Pages is static hosting, so this backend has to be hosted separately for the deployed site to call it.

## 7. How the rules are enforced

* **Roles** - the JWT carries the role; `/api/patient/**`, `/api/doctor/**`, `/api/admin/**` are locked in `SecurityConfig`.
* **Own data only** - the patient/doctor is read from the token, never from the request, so nobody can read another person's appointments or prescriptions.
* **Doctor availability** - doctors are present by default; weekly schedule + leave decide it. On leave (set by admin) or off-day → "Doctor not available today". Doctors have no availability switch.
* **No double booking** - a service check plus a database partial unique index (`DatabaseIndexInitializer`).
* **No-show** - doctor marks it, or `NoShowScheduler` cancels BOOKED appointments 60 minutes after the slot ended (`app.appointments.no-show-grace-minutes`).
* **Time zone** - "today" uses `app.timezone` (Asia/Kolkata), not the server's.

## 8. Finance and pharmacy
Invoices are created automatically when a visit is marked consulted (amount = the doctor's fee). Pharmacy keeps medicine stock.
`ddl-auto=update` is fine for development; add Flyway migrations before production.
