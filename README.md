# 🚀 Bulk Email Sender - SvelteKit & Hono Platform

A modern, high-performance, web-based **Bulk Email Sender** application built with a **SvelteKit 2.0 frontend** and a **Hono backend**.
<div align="center">

# 📧 Bulk Email Sender Platform

### Enterprise Email Campaign Management System

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=24&pause=1200&color=00F7FF&center=true&vCenter=true&width=950&lines=Bulk+Email+Sender+Platform;SvelteKit+2+%2B+Hono;Enterprise+Email+Campaign+Manager;SMTP+Automation+Platform;Assignment+Migration+Completed;Built+by+Priyanshu+Rai"/>

<br>

<img src="https://img.shields.io/github/stars/ipriyxtech-svg/bulk-emailsender-assigment?style=for-the-badge"/>
<img src="https://img.shields.io/github/forks/ipriyxtech-svg/bulk-emailsender-assigment?style=for-the-badge"/>
<img src="https://img.shields.io/github/last-commit/ipriyxtech-svg/bulk-emailsender-assigment?style=for-the-badge"/>
<img src="https://img.shields.io/github/license/ipriyxtech-svg/bulk-emailsender-assigment?style=for-the-badge"/>

<br><br>

<img src="https://skillicons.dev/icons?i=svelte,typescript,nodejs,sqlite,tailwind,docker,git,github,vscode"/>

</div>
---

## ✅ Assignment Migration & Completion Summary

This repository has been fully migrated according to all assignment requirements specified in [PROJECT_ASSIGNMENT.md](file:///c:/Users/Priyanshu/Desktop/assignment-main/PROJECT_ASSIGNMENT.md):

1. **Backend Migration (Node.js + Hono)**:
   - Replaced Bun-exclusive runtime dependencies with Node.js compatible modules (`better-sqlite3` + `@hono/node-server`).
   - Clean TypeScript setup (`tsc` build outputs 0 errors).

2. **Frontend Migration (SvelteKit 2.0)**:
   - Migrated legacy `public/` (vanilla HTML/JS) frontend to modern **SvelteKit 2.0** with **Svelte 5** & **TailwindCSS**.
   - Fully typed with TypeScript (`svelte-check` passes with 0 errors).

3. **Key Completed Features**:
   - 🔐 **Authentication**: User Registration, Login, Argon2 password hashing, and Session tokens.
   - ⚙️ **SMTP Profiles**: Profile CRUD, default toggles, preset configs, and live connection tester.
   - ✉️ **Bulk Email Dispatch**: Excel/CSV uploader, TipTap WYSIWYG editor, dynamic `{{FirstName}}` placeholders, live preview.
   - ⚡ **Sending Modes**: Immediate, Batch (custom size & delays), and Scheduled execution with email alerts.
   - 📊 **Live Dashboard**: Real-time batch progress monitor, pause/resume/cancel controls, smart polling.
   - 📈 **Audit Reports**: Searchable delivery logs with CSV and JSON export options.
   - 📦 **Deployment Ready**: Dockerfile, docker-compose, and DEPLOYMENT.md included.

---

## 🌟 Key Features

### 🔐 1. Authentication & Security
- User registration & login with client-side & server-side validation.
- Secure password hashing powered by **Argon2**.
- Cryptographically signed HMAC session tokens with HTTP-only cookies and Bearer token fallback.
- Multi-user isolation for SMTP profiles, logs, and scheduled tasks.

### ⚙️ 2. SMTP Profile Management
- Support for multiple user SMTP sending profiles (Gmail, Outlook, SendGrid, custom server nodes).
- Set default sending profiles with one-click toggles.
- Preset configuration helpers for quick setup.
- **Live Connection Tester**: Verify host, port, credentials, and SSL/TLS handshakes before saving.

### ✉️ 3. Contact Merging & Email Composer
- **Excel & CSV File Parser**: Drag-and-drop `.xlsx`, `.xls`, or `.csv` files with automatic column detection.
- **Dynamic Placeholders**: Merge variables like `{{FirstName}}`, `{{LastName}}`, `{{Email}}`, and `{{Company}}`.
- **WYSIWYG & HTML Code Editor**: Import HTML files directly or write rich responsive templates.
- **Live Email Preview Modal**: Test variable substitutions on real contact samples before sending.

### ⚡ 4. Flexible Dispatch Modes
- **Immediate Send**: Direct dispatch for instant delivery.
- **Batch Send**: Configurable rate limits (batch size, email delay in seconds, batch delay in minutes) to respect SMTP server thresholds.
- **Scheduled Send**: Schedule campaigns for precise future timestamps with optional email notifications upon execution.

### 📊 5. Real-Time Dashboard & Smart Polling
- Live batch progress monitor with interactive progress bars, sent/failed metrics, and delay countdown timers.
- Live controls: Pause, Resume, or Cancel active sending jobs.
- Smart Polling: Dynamic polling intervals that optimize network traffic when jobs are active.

### 📈 6. Analytics & Export Reports
- Searchable & filterable delivery audit logs.
- Export logs as **CSV** or **JSON**.
- Complete error trace reporting for bounced or failed emails.

---

## 🏗️ Project Architecture

```
assignment-main/
├── src/                           # Hono API Backend
│   ├── app.ts                     # Main Hono app setup & CORS config
│   ├── types.ts                   # TypeScript interfaces
│   ├── middleware/                # Auth middleware
│   ├── routes/                    # API endpoints
│   │   ├── auth.ts                # Register, login, logout, user info
│   │   ├── config.ts              # SMTP CRUD & connection tester
│   │   ├── dashboard.ts           # Dashboard stats & poll status
│   │   ├── report.ts              # Audit logs & CSV/JSON export
│   │   └── send.ts                # Immediate, batch & scheduled sending
│   └── services/                  # Core services (Database, Email, Batch, Scheduler)
├── frontend/                      # SvelteKit 2.0 Frontend App
│   ├── src/
│   │   ├── routes/
│   │   │   ├── (auth)/            # Login & Register views
│   │   │   └── (app)/             # Protected App layout (Dashboard, Send, Config, Reports, Scheduled)
│   │   ├── lib/
│   │   │   ├── api/client.ts      # API client fetch wrapper
│   │   │   ├── stores/            # Svelte stores (auth, toast, dashboard)
│   │   │   └── components/        # Reusable Svelte UI components
│   ├── svelte.config.js
│   ├── vite.config.ts
│   └── tailwind.config.js
├── data/                          # SQLite databases (users.db, scheduler.db)
├── uploads/                       # Uploaded Excel & HTML files
└── package.json
```

---

## 🛠️ Getting Started & Local Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher (or **Bun** v1.0.0+)
- **npm** / **yarn** / **pnpm** / **bun**

---

### Step 1: Install & Run Backend Server

1. Open terminal in the project root directory:
   ```bash
   npm install
   ```

2. Start the Hono API server:
   ```bash
   npm run dev
   # Or using Bun:
   bun run src/app.ts
   ```
   The backend API will run on `http://localhost:3000`.

---

### Step 2: Install & Run SvelteKit Frontend

1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   npm install
   ```

2. Start the SvelteKit development server:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

---

## 📡 API Endpoint Reference

### 🔐 Authentication (`/auth`)
- `POST /auth/register` - Create a new user account.
- `POST /auth/login` - Authenticate user & issue session token/cookie.
- `POST /auth/logout` - Clear session token.
- `GET /user/info` - Get current authenticated user details.

### ⚙️ SMTP Configuration (`/config/smtp`)
- `GET /config/smtp` - List all SMTP profiles for authenticated user.
- `POST /config/smtp` - Create a new SMTP profile.
- `PUT /config/smtp/:id` - Update existing SMTP profile.
- `DELETE /config/smtp/:id` - Delete an SMTP profile.
- `POST /config/smtp/test` - Test SMTP server connection credentials.
- `POST /config/smtp/:id/set-default` - Mark profile as default.

### ✉️ Email Sending (`/send`)
- `POST /send` - Execute email sending job (Immediate, Batch, or Scheduled).
- `GET /send/status` - Get live status of active batch job.
- `POST /send/pause` - Pause active batch job.
- `POST /send/resume` - Resume paused batch job.
- `POST /send/cancel` - Cancel active batch job.

### 📊 Dashboard & Reports (`/dashboard` & `/report`)
- `GET /dashboard/stats` - Fetch overall campaign statistics.
- `GET /dashboard/poll-status` - Check if active jobs require client polling.
- `GET /report` - Fetch searchable delivery audit logs.
- `GET /report/export/csv` - Export logs as CSV file.
- `GET /report/export/json` - Export logs as JSON file.
- `DELETE /report/clear` - Clear all delivery logs.

### ⏰ Scheduler (`/schedule`)
- `GET /schedule/jobs` - List all upcoming & completed scheduled jobs.
- `DELETE /schedule/jobs/:id` - Cancel a scheduled job.

---

## 🎨 UI Screenshots & Features Overview

- **Dark Glassmorphism Theme**: Built with modern TailwindCSS, glass panels, subtle gradients, and reactive toast alerts.
- **Responsive Layout**: Designed for mobile, tablet, and desktop screens with collapsible sidebar navigation.
- **Accessibility & UX**: Keyboard navigation support, loading spinner states, and error handling.

---

## 🚀 Production Deployment

Deployment options and complete guides are documented in [DEPLOYMENT.md](file:///c:/Users/Priyanshu/Desktop/assignment-main/DEPLOYMENT.md):

- **Docker Compose (Zero Config)**: `docker compose up -d`
- **Render / Railway / Cloud**: Deploy root Dockerfile or Node.js service
- **Vercel + Render Split**: Frontend on Vercel, Backend on Render

---

## 📄 License

MIT License.

