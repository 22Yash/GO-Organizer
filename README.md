# GitHub Organizer

A full-stack web application that scans GitHub repositories to find unused image assets and unused JavaScript/TypeScript imports, with downloadable PDF reports.

## Live Demo

* **Interactive Demo (no login needed):** [https://go-organizer.vercel.app/?demo=1](https://go-organizer.vercel.app/?demo=1)
* **Frontend (Vercel):** [https://go-organizer.vercel.app](https://go-organizer.vercel.app)
* **Backend (Render):** [https://go-organizer.onrender.com](https://go-organizer.onrender.com)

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
* `VITE_API_URL` — Backend URL (e.g. `http://localhost:5000`)

Start the frontend:
```bash
npm run dev
```

## Running Tests

```bash
cd backend && npm test
```

## Known Limitations

* **Private repositories are not supported yet:** `POST /api/scan` clones public GitHub `https://github.com/...` URLs without embedding user OAuth credentials in `git clone`.
* **Scoped analysis:** Only JavaScript/TypeScript imports and image/SVG asset files are analysed; unused source files, unused npm dependencies, and security scanning are not implemented.
* **Free hosting cold starts:** The deployed Render backend spins down when idle, so initial login or API requests can take up to ~50 seconds to wake up.

## Security Notes

* **JWT-protected routes:** `/api/github/repos`, `/api/scan`, `/api/dashboard/:userId`, `/api/reports/user-repos/:userId`, `/api/file/preview`, and `/api/file/impact` require a valid `Authorization: Bearer <token>` JWT verified by `backend/middleware/auth.js`. Routes scoped by `:userId` enforce ownership (`403 Forbidden` on mismatch), and `POST /api/scan` attributes scans strictly to `req.userId`.
* **Scan URL & path restrictions:** `POST /api/scan` validates `cloneUrl` against `^https://github\.com/[\w.-]+/[\w.-]+(\.git)?$`, clones shallowly (`--depth 1`) with a 60-second abort timeout, and cleans up temp directories in `finally`. `fileController.js` resolves paths against `os.tmpdir()` `repo-scan-*` directories, rejecting `..`, external absolute paths, and escaping symlinks.
