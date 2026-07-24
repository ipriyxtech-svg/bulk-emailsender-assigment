# 🚀 Bulk Email Sender - Deployment Guide

This guide covers step-by-step deployment instructions for the **Bulk Email Sender** platform (SvelteKit Frontend + Hono Backend).

---

## 📋 Table of Contents
1. [Prerequisites](#-prerequisites)
2. [Option 1: Docker Deployment (Recommended)](#option-1-docker-deployment-recommended)
3. [Option 2: Split Cloud Deployment (Vercel + Render)](#option-2-split-cloud-deployment-vercel--render)
4. [Option 3: Railway / Render Single Container](#option-3-railway--render-single-container)
5. [Option 4: VPS / Linux Server (PM2 + Nginx)](#option-4-vps--linux-server-pm2--nginx)
6. [Environment Variables Reference](#-environment-variables-reference)

---

## 🔑 Prerequisites

Before deploying, make sure you have:
- Node.js v18.0+ or Bun runtime installed.
- Git repository pushed to GitHub/GitLab.
- A strong `SESSION_SECRET` key for authentication security.

---

## Option 1: Docker Deployment (Recommended)

The project includes a multi-stage `Dockerfile` and `docker-compose.yml` for zero-configuration container deployment.

### Steps:
1. Clone your repository on the target server:
   ```bash
   git clone https://github.com/your-username/bulk-email-sender.git
   cd bulk-email-sender
   ```

2. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

3. Launch with Docker Compose:
   ```bash
   docker compose up -d --build
   ```

4. Access the application at `http://YOUR_SERVER_IP:3000`.

---

## Option 2: Split Cloud Deployment (Vercel + Render)

### A. Deploy Backend API on Render (Free Tier)
1. Sign in to [Render.com](https://render.com).
2. Click **New +** -> **Web Service**.
3. Connect your GitHub repository.
4. Set the following configuration:
   - **Environment**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
5. Add Environment Variables:
   - `NODE_ENV`: `production`
   - `SESSION_SECRET`: `your_random_64_character_secret`
6. Deploy! Render will give you a backend URL (e.g., `https://bulk-email-backend.onrender.com`).

### B. Deploy Frontend on Vercel
1. Sign in to [Vercel.com](https://vercel.com).
2. Import your GitHub repository.
3. Select the `frontend/` folder as the Root Directory.
4. Set Environment Variable:
   - `PUBLIC_API_URL`: `https://bulk-email-backend.onrender.com` (Your Render URL)
5. Click **Deploy**. Vercel will automatically build and host the SvelteKit app.

---

## Option 3: Railway / Render Single Container

1. Sign in to [Railway.app](https://railway.app) or [Render.com](https://render.com).
2. Create a new Web Service from Docker.
3. Select your repository — Railway/Render will automatically pick up the root `Dockerfile`.
4. Deploy with 1 click!

---

## Option 4: VPS / Linux Server (PM2 + Nginx)

### 1. Build Backend & Frontend
```bash
# On your server
git clone https://github.com/your-username/bulk-email-sender.git
cd bulk-email-sender

# Install & Build Backend
npm install
npm run build

# Install & Build Frontend
cd frontend
npm install
npm run build
cd ..
```

### 2. Start Backend using PM2
```bash
npm install -g pm2
pm2 start dist/app.js --name "email-sender-backend"
pm2 save
pm2 startup
```

### 3. Nginx Reverse Proxy Configuration (`/etc/nginx/sites-available/default`)
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5173; # SvelteKit preview or built app
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api/ {
        proxy_pass http://localhost:3000/; # Hono API server
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 🔐 Environment Variables Reference

| Variable | Required | Description | Example |
| :--- | :---: | :--- | :--- |
| `PORT` | Optional | Port for Hono backend server | `3000` |
| `SESSION_SECRET` | **Required** | Secret key for session cookies & JWT signing | `random_64_char_string` |
| `NODE_ENV` | Optional | Application runtime environment | `production` |
| `PUBLIC_API_URL` | Optional | Frontend API target URL | `http://localhost:3000` |

---

## 🎯 Verification Checklist

After deploying, verify the following:
- [x] Register a new user account & log in.
- [x] Add an SMTP configuration and test connection.
- [x] Upload an Excel contact list & send a test email.
- [x] Check dashboard live status & report delivery logs.
