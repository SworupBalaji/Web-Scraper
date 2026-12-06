# Mini Project: Accounts, Deletion and Cloud Deployment

## What was added to the project
**Backend (`server/`)**
- `models/User.js`: `User` schema (`name`, unique lowercase `email`, `passwordHash`), collection `users`.
- `utils/auth.js`: scrypt password hashing and HS256 JWT using Node's built-in `crypto` (no extra packages). `middleware/requireAuth.js` checks `Authorization: Bearer <token>`.
- `controllers/authController.js`: register, login, me.
- `models/ScrapeRecord.js`: new `owner` field (user id; `null` for the shared seed samples).
- `controllers/scrapeController.js`: scraping stores the owner; history and details show a user's own records plus the shared samples; new delete.
- `routes/api.js`, `app.js` (CORS allows DELETE), `server.js` (requires `JWT_SECRET`), `.env.example` (adds `JWT_SECRET`).
- `scripts/dbCheck.js`: tests insert, retrieve and delete against the real database.

**Frontend (`client/`)**: Login and Register pages, an auth context (`components/AuthContext.jsx`), protected routes, Login/Register or name + Logout in the navbar, a Delete button (with Confirm/Cancel) in History, SPA redirect files `public/_redirects` (Netlify) and `vercel.json`. Existing pages, colours, layout and classes are unchanged.

## API
| Method | Path | Login | Description |
|---|---|---|---|
| GET | `/api/health` | no | API and database status |
| POST | `/api/auth/register` | no | `{name,email,password}` (8+ chars) → 201 `{token,user}`; 400; 409 email exists |
| POST | `/api/auth/login` | no | `{email,password}` → 200 `{token,user}`; 401 |
| GET | `/api/auth/me` | yes | Current user |
| POST | `/api/scrape` | yes | Simulated scrape saved with the user as owner |
| GET | `/api/history` | yes | Own records + shared samples, newest first |
| GET | `/api/history/:id` | yes | One record (400 bad id, 404 missing or not yours) |
| DELETE | `/api/history/:id` | yes | Deletes your own record (403 for shared samples, 404 not found) |

## Run and test locally
```bash
docker compose up -d
cd server
cp .env.example .env        # keep your working MONGODB_URI; add JWT_SECRET (32+ random characters)
npm install
npm test                    # 8 unit tests
node scripts/dbCheck.js     # insert / retrieve / delete against MongoDB
npm run dev                 # http://localhost:5000
cd ../client && npm install && npm run dev    # http://localhost:5173
```
Manual flow: Register → you land on Home → scrape a URL → History shows it → View Details → Delete (Confirm) → log out and log in again. Shared samples show no Delete button.
In mongosh: `use webscraper`, `db.users.find()`, `db.scraped_data.find({origin:"user"})` (records carry an `owner`).

## Deployment checklist
**A. MongoDB Atlas**: create a free cluster; Database Access → add a user; Network Access → allow `0.0.0.0/0` (Render IPs change); Connect → Drivers → copy `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/webscraper?retryWrites=true&w=majority` (URL-encode special characters in the password).

**B. Backend on Render** (New → Web Service from your GitHub repo): Root Directory `server`, Build `npm install`, Start `npm start`. Environment variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` (frontend URL, no trailing slash), `SEED_ON_START=true`. Check `https://<service>.onrender.com/api/health` shows `"database":"connected"` (free tier may need about a minute to wake).

**C. Frontend on Vercel or Netlify**: Root Directory `client`, Build `npm run build`, Output `dist`, variable `VITE_API_BASE_URL=https://<service>.onrender.com/api` (set before the build). Then set Render's `CLIENT_ORIGIN` to the frontend URL and redeploy.

**D. Verify after deployment (the PDF's checklist)**: register → login → scrape → History shows it after reload → in Atlas Browse Collections confirm `webscraper.users` and `webscraper.scraped_data` → delete a record.

**E. Evidence**: screenshots of the live site (register, login, scrape, history, delete), Render dashboard with secret values hidden, Atlas collections, and `node scripts/dbCheck.js` output.

## Notes
- Never commit `server/.env` (your earlier zip contained one; it is excluded here). Rotate credentials if it was ever pushed.
- The token is kept in the browser's `localStorage` only for login; all data is stored in MongoDB.
- With `SEED_ON_START=true` the four shared samples are re-created if missing.
