# GitHub Organizer

A full-stack web application that scans GitHub repositories to find unused image assets and unused JavaScript/TypeScript imports, with downloadable PDF reports. Deployed on AWS EC2 behind NGINX with HTTPS.

## Live Demo

* **Live app:** [https://yash-organizer.duckdns.org](https://yash-organizer.duckdns.org)
* **Interactive Demo (no login needed):** [https://yash-organizer.duckdns.org/?demo=1](https://yash-organizer.duckdns.org/?demo=1)
* **Health check:** [https://yash-organizer.duckdns.org/health](https://yash-organizer.duckdns.org/health)

## Screenshots

| Dashboard | Repository Scan | PDF Report |
| --- | --- | --- |
| ![Dashboard](docs/screenshot-dashboard.png) | ![Scan Results](docs/screenshot-scan.png) | ![PDF Report](docs/screenshot-report.png) |

## Features

* **Login-Free Demo Mode:** Explore the dashboard, browse sample repositories, run a simulated scan, and export PDF/JSON reports without signing in (`?demo=1` or "Try Demo").
* **GitHub OAuth2 Login:** Authenticate with GitHub to browse your repositories and track scan history per account.
* **Unused JS/TS Import Scanner:** Uses Babel AST scope bindings (`@babel/parser` + `@babel/traverse`) across `.js`, `.jsx`, `.ts`, and `.tsx` files while respecting JSX components, TypeScript `import type`/type positions, and side-effect imports.
* **Unused Image & Asset Scanner:** Searches `.js`, `.jsx`, `.ts`, `.tsx`, `.html`, `.css`, `.scss`, `.json`, and `.md` sources to flag unreferenced `.png`, `.jpg`, `.jpeg`, `.svg`, `.gif`, `.webp`, `.ico`, and `.avif` files.
* **Client-Side PDF & JSON Export:** Generates structured PDF cleanup reports (`jsPDF` + `jspdf-autotable`) and raw JSON downloads directly in the browser.
* **Health Endpoint:** `GET /health` reports API status and pings MongoDB, so uptime monitoring detects database problems as well as server problems.

## Tech Stack

### Frontend
* `react` `^19.1.0` & `react-dom` `^19.1.0`
* `react-router-dom` `^7.6.2`
* `vite` `^7.0.0` (`@vitejs/plugin-react` `^4.5.2`)
* `tailwindcss` `^4.1.11` (`@tailwindcss/vite` `^4.1.11`)
* `jspdf` `^3.0.1` & `jspdf-autotable` `^5.0.2`
* `jwt-decode` `^4.0.0`
* `lucide-react` `^0.525.0` & `react-icons` `^5.5.0`
* `react-syntax-highlighter` `^15.6.1`

### Backend
* `express` `^5.1.0`
* `mongoose` `^8.16.1`
* `axios` `^1.10.0`
* `jsonwebtoken` `^9.0.2`
* `simple-git` `^3.28.0`
* `@babel/parser` `^7.27.7` & `@babel/traverse` `^7.27.7`
* `globby` `^11.1.0`, `glob` `^11.0.3`, & `fs-extra` `^11.3.0`
* `cors` `^2.8.5`, `cookie-parser` `^1.4.7`, & `dotenv` `^16.6.1`

### Infrastructure
* **AWS EC2** (Ubuntu, `t3.micro`) with an Elastic IP
* **NGINX** as web server and reverse proxy
* **PM2** for process management and restart on boot
* **Let's Encrypt (Certbot)** for HTTPS with automatic renewal
* **MongoDB Atlas** for the database
* **UptimeRobot** for uptime monitoring on `/health`

## Architecture

```text
Browser --HTTPS--> NGINX (ports 80/443, EC2)
                     |-- /          -> React build (static files in /var/www/organizer)
                     |-- /api/*     -> Express on 127.0.0.1:5000 (PM2)
                     |-- /health    -> Express health route
                                         |-- MongoDB Atlas
                                         |-- GitHub OAuth / GitHub API
```

The React app and the API are served from one domain, so API calls use relative `/api/...` paths and no CORS configuration is needed in production. Only NGINX is exposed to the internet; Express and the database are not.

## How It Works

1. **OAuth:** The backend redirects to GitHub OAuth2, exchanges the authorization code for an access token, saves the user in MongoDB, and issues a 7-day JWT to the frontend.
2. **Repo List:** The authenticated dashboard requests `GET /api/github/repos`, which fetches the user's repositories from the GitHub API.
3. **Shallow Clone:** Selecting a repository and starting a scan triggers `POST /api/scan`, which clones the repository with `git clone --depth 1` into a temporary directory (with a 60-second timeout).
4. **Babel AST + Asset Reference Scan:** `unusedImportScanner.js` inspects Babel scope bindings for unused imports, and `unusedFileScanner.js` resolves relative, `public/`, `@/`, and template-literal folder asset references against image files.
5. **Results Saved in MongoDB:** Findings (`Unused Import` at `Low` severity, `Unused File` at `Medium` severity) are stored as a `CleanupActivity` document in MongoDB, and the temporary directory is removed in `finally`.
6. **Client-Side PDF:** Scan results and saved reports are rendered in the UI and exported to PDF in the browser via `generatePdfReport.js`.

## Local Setup

### 1. Create a GitHub OAuth App (for local development)
In GitHub **Settings -> Developer settings -> OAuth Apps**, create an app with:
* **Homepage URL:** `http://localhost:5173`
* **Authorization callback URL:** `http://localhost:5000/api/auth/github/callback`

A GitHub OAuth app accepts only one callback URL, so production uses a separate OAuth app (see Deployment).

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:
* `MONGO_URI` — MongoDB connection string
* `PORT` — API port (e.g. `5000`)
* `FRONTEND_URL` — Frontend origin for CORS and OAuth redirect (`http://localhost:5173`)
* `GITHUB_CLIENT_ID` — GitHub OAuth App Client ID
* `GITHUB_CLIENT_SECRET` — GitHub OAuth App Client Secret
* `GITHUB_REDIRECT_URI` — `http://localhost:5000/api/auth/github/callback`
* `JWT_SECRET` — Secret used to sign and verify JWTs

Start the backend:
```bash
node server.js
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env
```

Fill in `frontend/.env`:
* `VITE_API_URL` — Backend URL for local development (e.g. `http://localhost:5000`)

Start the frontend:
```bash
npm run dev
```

## Running Tests

```bash
cd backend && npm test
```

## Deployment (AWS EC2)

The production site runs on a single Ubuntu EC2 instance.

**Server setup**
* Elastic IP attached; security group allows HTTP (80) and HTTPS (443) from anywhere and SSH (22) only from the maintainer's IP. App and database ports are not exposed.
* A 2 GiB swap file lets the Vite build complete on a 1 GiB instance.
* Express runs under PM2 (`organizer-api`) with `pm2 startup` and `pm2 save`, so it restarts after a crash or reboot. `pm2-logrotate` limits log size.
* HTTPS certificates are issued by Let's Encrypt through Certbot and renew automatically. `unattended-upgrades` applies OS security patches.
* MongoDB Atlas allows connections only from the server's IP.

**Production configuration**
* `backend/.env` uses the same variable names as local development, with production values:
  * `FRONTEND_URL=https://yash-organizer.duckdns.org` (no trailing slash)
  * `GITHUB_REDIRECT_URI=https://yash-organizer.duckdns.org/api/auth/github/callback`
  * `PORT=5000`
* `frontend/.env.production` sets `VITE_API_URL=` (empty), because the frontend already calls `/api/...` paths on the same origin.
* A separate production GitHub OAuth app is used, with homepage `https://yash-organizer.duckdns.org` and the callback above.

**NGINX (core of the config)**
```nginx
server {
    server_name yash-organizer.duckdns.org;
    root /var/www/organizer;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location = /health {
        proxy_pass http://127.0.0.1:5000;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**Releasing an update**
1. Push to `main` from a development machine.
2. On the server, run the deploy script, which runs `git pull --ff-only`, `npm ci --omit=dev` in `backend/`, `pm2 restart organizer-api --update-env`, `npm ci && npm run build` in `frontend/`, copies `dist/` to `/var/www/organizer`, and checks `/health`.

**Operations**
* UptimeRobot monitors `https://yash-organizer.duckdns.org/health` with email alerts.
* An EC2 image (AMI) backup is taken after major changes, and recovery after `sudo reboot` has been tested.

## Known Limitations

* **Private repositories are not supported yet:** `POST /api/scan` clones public GitHub `https://github.com/...` URLs without embedding user OAuth credentials in `git clone`.
* **Scoped analysis:** Only JavaScript/TypeScript imports and image/SVG asset files are analysed; unused source files, unused npm dependencies, and security scanning are not implemented.
* **Single-server deployment:** The app runs on one small EC2 instance with no load balancing or horizontal scaling, which is sized for a portfolio project.

## Security Notes

* **JWT-protected routes:** `/api/github/repos`, `/api/scan`, `/api/dashboard/:userId`, `/api/reports/user-repos/:userId`, `/api/file/preview`, and `/api/file/impact` require a valid `Authorization: Bearer <token>` JWT verified by `backend/middleware/auth.js`. Routes scoped by `:userId` enforce ownership (`403 Forbidden` on mismatch), and `POST /api/scan` attributes scans strictly to `req.userId`.
* **Scan URL & path restrictions:** `POST /api/scan` validates `cloneUrl` against `^https://github\.com/[\w.-]+/[\w.-]+(\.git)?$`, clones shallowly (`--depth 1`) with a 60-second abort timeout, and cleans up temp directories in `finally`. `fileController.js` resolves paths against `os.tmpdir()` `repo-scan-*` directories, rejecting `..`, external absolute paths, and escaping symlinks.
* **Production hardening:** All traffic is served over HTTPS. Secrets live only in the server's `.env` (permissions `600`), never in Git. The database accepts connections only from the server's IP, SSH is limited to the maintainer's IP, and any secret that has been exposed is rotated.
