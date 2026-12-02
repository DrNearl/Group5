# VLU Lab Attendance & Management System

A web application for Van Lang University to manage student duty schedules, attendance, lab equipment, and incidents. Students check in and out from a browser by scanning a student card or personal QR code; the browser requests GPS location and the server validates it against the campus geofence.

Built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma, and PostgreSQL.

## Contents

- [Features](#features)
- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [How check-in works](#how-check-in-works)
- [Pages](#pages)
- [Commands](#commands)
- [Project layout](#project-layout)
- [Troubleshooting](#troubleshooting)
- [Deployment notes](#deployment-notes)
- [Known limitations](#known-limitations)
- [Documentation](#documentation)

## Features

- **Attendance.** Students scan a barcode or personal QR code, or use the rotating QR session from a phone. Check-in and check-out require GPS coordinates inside the configured campus boundary.
- **Students.** Maintain student records, import student lists, and issue or revoke individual QR codes. Individual codes can be sent by email through Brevo.
- **Duty schedules.** Assign students to labs and shifts, then review their attendance.
- **Lab operations.** Manage the equipment inventory and follow each incident through to resolution.
- **Administration.** Dashboard summaries, audit logs, staff accounts, and account settings.
- **Languages.** Vietnamese and English.

## Requirements

- Node.js 18 or later, with npm
- PostgreSQL 14 or later, with an empty database created for this app
- Git, if you are cloning the repository

## Quick start

1. Clone the repository:

   ```bash
   git clone https://github.com/DrNearl/Group5.git
   cd Group5
   ```

2. Create `.env` from the template before installing dependencies. Prisma Client is generated automatically during install and needs the datasource URL from this file.

   ```bash
   # macOS / Linux
   cp .env.example .env

   # Windows PowerShell
   Copy-Item .env.example .env
   ```

3. Edit `.env`: set `DATABASE_URL` to your PostgreSQL username, password, host, port, and database; replace both example secrets with different private random values (see [Configuration](#configuration)). Create the database in PostgreSQL before continuing. For example, create a database named `fitlab_db`.

4. Install dependencies. The `postinstall` script generates Prisma Client from the checked-in schema. The development and build scripts regenerate it before starting too, so a clone or schema update does not keep using a stale client.

   ```bash
   npm install
   ```

5. Create the tables and load sample data:

   ```bash
   npm run prisma:push
   npm run prisma:seed
   ```

   `prisma:push` syncs the schema to the database named in `DATABASE_URL`. The seed script only adds missing sample records, so you can run it again without replacing existing records.

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open <http://localhost:3000/absproxy/3000>.

   The app is served under the path prefix `/absproxy/3000` by default because it is deployed behind FITLAB's proxy. To serve it somewhere else, set `BASE_PATH` in `.env` and restart the server. For example, `BASE_PATH=` (empty) would serve it from `http://localhost:3000/`. Pages, API routes, and static assets all use the same prefix.

### Sample account

The seed creates an administrator with username `admin` and password `123456`. Use it only for local development; change it before sharing or deploying the app.

## Configuration

Settings live in `.env`. Do not commit this file or any real credentials.

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string, for example `postgresql://postgres:password@localhost:5432/fitlab_db?schema=public`. URL-encode special characters in the password. |
| `BASE_PATH` | No | Path prefix for the app. Defaults to `/absproxy/3000`. |
| `QR_JWT_SECRET` | Yes | Private secret for signing rotating and personal QR tokens. The code has a built-in fallback; replace the example value before use. |
| `JWT_SECRET` | Yes | Unique random secret of at least 32 characters. Signs staff sessions; the server refuses to start if a placeholder or weak value is used. |
| `BREVO_API_KEY` | No | Brevo API key, needed only to email individual QR codes to students. |
| `BREVO_SENDER_EMAIL` | No | Verified Brevo sender address used with the key above. |
| `NODE_ENV` | No | `development` or `production`. Set by `npm run dev` and `npm start`. |

To generate a random secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run it once per secret so that `JWT_SECRET` and `QR_JWT_SECRET` differ.

## How check-in works

Attendance is based on a student card barcode, personal QR code, or the rotating QR check-in flow. The browser requests a fresh GPS fix for check-in and check-out. The server accepts a location only within 300 m of `10.827687, 106.700021` and when reported GPS accuracy is at most 200 m. If location access is denied, inaccurate, or outside the boundary, the student flow is blocked. GPS coordinates are validated by the server but are supplied by the student's device. An Admin can record or adjust attendance without the student GPS flow by providing a reason; the action is audited.

**Student card or personal QR.** The scan page can read a card barcode or personal QR code using the device camera. Check-in/out is recorded on the same device after the GPS check succeeds.

**Rotating QR session.** `/qr-station` displays a signed QR token that lasts 30 seconds and refreshes every 20 seconds. Students open `/mobile-checkin`, enter their student ID, and submit with GPS enabled. The token is public and its short expiry does not prove physical presence by itself.

Staff can issue an individual QR code to a student from `/students` and revoke it. A student can also scan their card barcode instead.

## Pages

| Path | Purpose |
| --- | --- |
| `/` | Barcode scan station (USB scanner) |
| `/scan-station` | Webcam barcode scan station |
| `/qr-station` | Rotating lab QR display |
| `/mobile-checkin` | Student mobile check-in |
| `/dashboard` | Attendance and lab overview |
| `/schedules` | Student duty schedules |
| `/students` | Student records and individual QR codes |
| `/equipments` | Lab equipment inventory |
| `/incidents` | Equipment incident reports |
| `/users` | Staff account management |
| `/audit-logs` | Administrative activity history |
| `/settings` | Account settings |

Staff pages use a signed, `HttpOnly` session cookie. Server-side checks protect sensitive account, student, audit, profile, and attendance-adjustment operations. API authorization is not complete; see [Known limitations](#known-limitations). Every path above is relative to `BASE_PATH`.

## Commands

```bash
npm install               # Install dependencies and generate Prisma Client
npm run dev               # Generate Prisma Client, then start the development server
npm run build             # Generate Prisma Client, then build the production app
npm start                 # Serve the production build
npm run lint              # Run Next.js linting
npm run prisma:generate   # Generate Prisma Client
npm run prisma:push       # Generate Prisma Client and sync schema to PostgreSQL
npm run prisma:seed       # Add sample data
```

After you edit `prisma/schema.prisma`, the dev/build hooks regenerate Prisma Client automatically. To sync the schema to your database, run:

```bash
npm run prisma:push
```

## Project layout

```text
app/             Pages and Next.js API route handlers
components/      Shared layout and page components
hooks/           Shared React hooks
lib/             Prisma client, authentication, QR, attendance, and API logic
prisma/          Schema, migrations, and seed script
public/          Logos, images, and scan feedback audio
docs/            QR attendance plan and database/CRUD reference
```

## Troubleshooting

**The page returns 404 at `http://localhost:3000`.** The app is served under `BASE_PATH`, which defaults to `/absproxy/3000`. Open `http://localhost:3000/absproxy/3000`, or change `BASE_PATH` in `.env` and restart.

**Styles, images, or scripts fail to load.** `BASE_PATH` changed after the server started. Stop the server and run `npm run dev` again. For a production build, run `npm run build` again after changing it.

**Prisma reports that the client is missing or out of date.** Run `npm run prisma:generate`, then restart the server.

**Prisma cannot find the database, or tables are missing.** Make sure PostgreSQL is running, the database in `DATABASE_URL` already exists, and the username/password are correct. Then run `npm run prisma:push`.

**Prisma says `labId` or a relation is missing in `DutySchedule.create()`.** Stop the development server and run `npm run prisma:generate`, then run `npm run prisma:push` and restart with `npm run dev`. `npm install` and the dev/build hooks also generate the client automatically.

**Login fails after you change a secret.** Changing `JWT_SECRET` or `QR_JWT_SECRET` invalidates tokens signed with the old value, including individual QR codes you have already issued. Sign in again and reissue the codes.

**The webcam scan station cannot open the camera.** Browsers allow camera access only on `localhost` or over HTTPS, and only after you grant permission. Check the site's camera permission in your browser.

## Deployment notes

- Set private values for `JWT_SECRET` and `QR_JWT_SECRET`, and change the seeded `admin` password or remove that account.
- Set `BASE_PATH` to match the path prefix your host serves the app under.
- Run `npm run build`, then `npm start`.
- Back up the PostgreSQL database regularly and keep credentials out of version control.

## Known limitations

This is a coursework prototype. Review these limitations before exposing it to a shared or production network.

### Security and attendance

- Server-side authorization is not applied to every API. Student and staff account management, audit records, profile access, and some attendance adjustments are protected; dashboard reads, schedules, equipment, incidents, scan, and QR session flows still include public or unguarded routes.
- Staff sessions are HMAC-signed and use an `HttpOnly` cookie. `JWT_SECRET` must be a unique random value with at least 32 characters. The rotating QR module still has a built-in fallback secret, so configure a private `QR_JWT_SECRET` before deployment.
- GPS is requested by the browser and checked again by the server against the 300 m campus radius and 200 m maximum reported accuracy. The server cannot attest that device-supplied coordinates are genuine; a modified client can forge them.
- The rotating QR session endpoint is public. Tokens expire after 30 seconds and refresh every 20 seconds, but expiry and GPS checks alone do not prevent a determined user from sharing credentials or spoofing location.
- The one-device-per-student check relies on a browser identifier stored in `localStorage` and can be bypassed by clearing browser data or using another device.
- Check-ins create a new attendance schedule using the first shift in the database and currently record `ON_TIME`; they are not matched to assigned duty schedules, and the configured grace period is not applied. New GPS attendance records do not require a lab and store `labId` as `NULL`; existing schedules retain their lab assignments.
- The QR plan document still describes a 15-second token interval, while the code uses 30-second token expiry and a 20-second display refresh. Automated tests are not included.

### Database and deployment

- PostgreSQL is the active provider. For a new local database, use `npm run prisma:push` to create or update tables. The checked-in historical migration SQL includes SQLite-specific statements and is not ready for PostgreSQL `prisma migrate deploy` until migration history is rebuilt.
- The default base path is `/absproxy/3000`; set `BASE_PATH` if the deployment uses another URL prefix.
- Camera and GPS access require browser permission and a secure context: HTTPS in deployment, or `localhost` during local development.

## Documentation

- [Database ERD and CRUD matrix](docs/DATABASE_ERD_CRUD.md)
- [Dynamic QR attendance plan](docs/KE_HOACH_DIEM_DANH_QR_CODE.md)
