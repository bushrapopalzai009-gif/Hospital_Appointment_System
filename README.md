# Carepoint Hospital Appointment System

> Semester project: Carepoint Hospital Appointment System

A full-stack appointment platform built with MongoDB, Express, React, and Node.js. It includes patient and doctor authentication, public doctor discovery, scheduling, appointment management, notifications, and role-aware dashboards.

## Features

- JWT authentication, bcrypt password hashing, and patient/doctor/admin role checks.
- Doctor search by name and specialty, profiles, office hours, breaks, and generated appointment slots.
- Three-step booking with backend availability checks, past-date checks, and collision protection through a unique MongoDB slot key.
- Appointment confirmation, cancellation, rescheduling, and completion actions with user notifications.
- Patient and doctor dashboards, a doctor availability editor, and admin workflows for doctor approval, patient account management, appointments, and departments.
- Admin overview with live database counts and appointment status summaries.
- Customer contact form with server-side validation, MongoDB persistence, and an admin inquiry inbox with read/resolved states.
- Responsive public pages, forms, helpful empty/error states, and seeded development accounts.

## Technology

- Client: React 18, React Router, Axios, Lucide, Vite.
- API: Node.js, Express, Mongoose, Zod, JWT, bcryptjs, Helmet, rate limiting.
- Database: MongoDB.

## Project structure

```text
client/                 React application
  src/App.jsx           Public site, doctor discovery, profiles, booking, auth
  src/pages.jsx         About/contact pages and patient/doctor dashboards
  src/AdminPages.jsx    Admin overview and management workflows
  src/styles.css        Responsive design system
server/                 Express API
  models/index.js       Mongoose schemas, references, and unique booking indexes
  routes/api.js         REST endpoints, RBAC, and booking rules
  middleware/auth.js    JWT authentication and role checks
  seed.js               Development account and sample data seed
```

## Requirements

- Node.js 20 or newer and npm.
- A local MongoDB service or a MongoDB Atlas connection string.

## Setup

For Windows users, the easiest option is to double-click [`run.bat`](run.bat). It installs dependencies on first use, creates the local API environment file, starts the API and frontend, and opens the app. See [SETUP.md](SETUP.md) for prerequisites and troubleshooting.

1. Configure the API environment:

   ```powershell
   Copy-Item server/.env.example server/.env
   ```

   Set `MONGO_URI` and a long random `JWT_SECRET` in `server/.env`. `CLIENT_URL` should match the Vite URL (default `http://localhost:5173`).

2. Install dependencies:

   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

3. Seed sample doctors, departments, and demo users:

   ```bash
   npm run seed --prefix server
   ```

4. Start the API and web app from the project root:

   ```bash
   npm run dev
   ```

   The API is available at `http://localhost:5000`, the client at `http://localhost:5173`, and health status at `/api/health`.

## Run from Visual Studio Code

1. Open the project root folder in VS Code.
2. On the first run, open **Terminal → Run Task… → Carepoint: first-time setup**. This installs the root, API, and frontend packages and creates `server/.env` with a development JWT secret.
3. Start MongoDB locally or set the MongoDB Atlas URI in `server/.env`.
4. Press **F5** and choose **Carepoint: Run website**. VS Code starts the frontend and API, then opens the website at `http://localhost:5173`.
5. To load sample accounts and doctors, use **Terminal → Run Task… → Carepoint: seed demo data** after MongoDB is available.

The launch profiles and tasks are in `.vscode/launch.json` and `.vscode/tasks.json`. The API can also be started by choosing **Carepoint: Debug API**.

## Demo accounts

Seeded local development password for all demo users: `Carepoint2026!`

| Role | Email |
| --- | --- |
| Admin | `admin@hospital.com` |
| Doctor | `doctor@hospital.com` |
| Patient | `patient@hospital.com` |

These credentials are for local development only. Change them before exposing a deployment.

## API overview

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET/PUT /api/auth/me` |
| Doctors | `GET /api/doctors`, `GET /api/doctors/:id`, `GET /api/doctors/:id/availability`, `PUT /api/doctors/:id/availability` |
| Appointments | `POST /api/appointments`, `GET /api/appointments`, `GET /api/appointments/:id`, `PATCH/DELETE /api/appointments/:id` |
| Notifications | `GET /api/notifications`, `PATCH /api/notifications/:id/read` |
| Admin | `GET /api/admin/overview`, `GET/PATCH /api/admin/users`, `GET/PATCH/POST /api/admin/doctors`, `GET /api/admin/appointments`, `GET/PATCH /api/admin/messages`, department creation |
| Contact | `POST /api/contact` |

Protected routes require `Authorization: Bearer <token>`. Doctor self-registration creates an account pending admin approval; seeded doctors are approved. Appointment mutations verify the requesting user's relationship to the appointment and enforce role rules.

## Main user journeys

1. Register a patient account or sign in with a seeded demo account.
2. Browse approved doctors and inspect their profiles and open slots.
3. Choose a date and time, enter a visit reason, and submit the booking. The API checks the doctor's schedule, blocked dates, past times, and MongoDB's unique slot indexes before it saves the appointment.
4. Patients can view, cancel, or reschedule their appointments. Doctors can confirm, complete, cancel, and manage their schedule.
5. Admins can approve or deactivate doctors, create doctor accounts, activate/deactivate patients, review appointment statuses, and add departments.

## Project notes for presentation

- **Architecture:** React SPA → Express REST API → MongoDB through Mongoose. The Vite development server proxies `/api` to the API server.
- **Access control:** JWT middleware authenticates private requests; role middleware restricts management actions; appointment reads and updates also check record ownership.
- **Double booking protection:** the API checks schedule rules and MongoDB enforces unique `slotKey` and `patientSlotKey` indexes, so simultaneous requests cannot claim the same doctor or patient slot.
- **Limitations:** in-app notifications are stored in MongoDB, but email/SMS delivery and scheduled reminders need a provider/worker. GitHub Pages only hosts the static client; a separate API and database deployment is needed for live booking.

## Publish the frontend with GitHub Pages

The workflow at `.github/workflows/deploy-pages.yml` builds and publishes the React client whenever a commit is pushed to `main`. In the GitHub repository, open **Settings → Pages** and set the build source to **GitHub Actions**. After the workflow succeeds, the site URL is `https://bushrapopalzai009-gif.github.io/Hospital_Appointment_System/`.

GitHub Pages hosts static files only; it does not run this Express API or MongoDB. To make sign-in and appointment actions work on the public site, deploy the `server/` API and MongoDB separately, then add a repository Actions variable named `VITE_API_URL` with the public API base URL (for example, `https://api.example.com/api`). Without that backend, the public pages can render but data-backed actions will be unavailable.

## Notes

- Vite proxies `/api` requests to the local Express service.
- The browser shows useful demo specialist cards if the API is unavailable. Real booking requires a running API and MongoDB database.
- Notification reminders are created for booking and appointment changes. A scheduled reminder worker/email/SMS provider is not configured in this local project.
- The contact form is a front-end inquiry form; connect it to a mail service or API before deployment.
