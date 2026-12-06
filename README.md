# Web Scraper (MERN) — CSE 3395 Minor Project

Enter a website URL and view the title, headings, links and products a scraper would collect. Each run is saved to MongoDB and listed on a History page.

> **Simulated scraping.** As the assignment allows, no live website is fetched. The server builds *sample* data from the domain name (same URL → same data) and every result is labelled "Simulated data". Sample products/prices are fake. The server never requests the user's URL, so there is no SSRF risk.

## Features
- Navbar (logo, Home, History, About), active state, mobile menu, keyboard-accessible
- Home: URL form, client + server validation (http/https only), loading state, duplicate-submit lock, Clear button, illustration
- Details page: URL, title, date/time, headings, links, products, empty/error states, invalid-ID handling
- History page: records from MongoDB, newest first, loading/empty/error states, filter box, responsive table, View Details
- REST API, centralized error handling, CORS, env-based config, idempotent seed data

## Stack
| Part | Tech | Why |
|---|---|---|
| Client | React 18 + Vite, `react-router-dom` | UI and routing |
| Server | Node.js, Express, `mongoose`, `cors`, `dotenv` | REST API, MongoDB models, CORS, env config |
| DB | MongoDB 7 in Docker, `mongosh` | Persistent storage |

## Structure
```
web-scraper/
├── docker-compose.yml  .env.example  README.md
├── database/seed.mongosh.js        # sample data for mongosh
├── server/  server.js app.js  config/ models/ routes/ controllers/ middleware/ utils/ scripts/seed.js tests/
└── client/  src/{components,pages,services,utils,styles}  App.jsx main.jsx
```

## Prerequisites
Node.js 18+, Docker Desktop (or Docker Engine + Compose v2). Docker also provides `mongosh` inside the container, so you need no local install.

## Setup
```bash
# 1. MongoDB (project root)
cp .env.example .env              # Windows PowerShell: copy .env.example .env
docker pull mongo:7
docker compose up -d
docker ps                         # webscraper-mongo should be "Up (healthy)"

# 2. Backend
cd server
cp .env.example .env              # Windows: copy .env.example .env
npm install
npm run dev                       # http://localhost:5000/api  (seeds 4 sample records on first start)

# 3. Frontend (new terminal)
cd client
cp .env.example .env
npm install
npm run dev                       # http://localhost:5173
```

### Environment files
| File | Variables |
|---|---|
| `.env` (root, for Docker) | `MONGO_PORT`, `MONGO_ROOT_USERNAME`, `MONGO_ROOT_PASSWORD` |
| `server/.env` | `PORT`, `MONGODB_URI`, `CLIENT_ORIGIN`, `SEED_ON_START` |
| `client/.env` | `VITE_API_BASE_URL` (Vite exposes only `VITE_*` variables; never put secrets here) |

**Host vs container URI.** The backend runs on your host, so it uses `localhost:27017` (the published port). If the API ran in another container on the same Compose network, use the service name: `mongodb://admin:…@mongo:27017/webscraper?authSource=admin`. The password in `MONGODB_URI` must match `MONGO_ROOT_PASSWORD`.

Port mapping: host `27017` → container `27017` (change `MONGO_PORT` if 27017 is busy). Data lives in the named volume `mongo_data`, so it survives `docker compose stop/start/restart` and `down` (but not `down -v`).

## MongoDB with mongosh (assignment step d)
```bash
# connect
docker exec -it webscraper-mongo mongosh -u admin -p change_me_locally --authenticationDatabase admin
```
Inside mongosh:
```js
use webscraper                       // switches to (and lazily creates) the database
db.createCollection("scraped_data")
db.scraped_data.insertMany([
  { url: "https://www.example.com", pageTitle: "Example Domain", scrapedDate: new Date(),
    headings: ["Example Domain"],
    links: [{ label: "More information", url: "https://www.example.com/more" }],
    products: [] },
  { url: "https://shop.test.com", pageTitle: "Test Shop", scrapedDate: new Date(),
    headings: ["Test Shop", "Offers"],
    links: [{ label: "Offers", url: "https://shop.test.com/offers" }],
    products: [{ name: "Sample Item", price: 100, currency: "INR", url: "https://shop.test.com/p/item" }] }
])
show collections
db.scraped_data.find().pretty()
db.scraped_data.find({ url: "https://www.example.com" })
db.scraped_data.countDocuments()
```
Or load the ready-made script (mounted at `/scripts`; safe to re-run, no duplicates):
```bash
docker exec webscraper-mongo mongosh -u admin -p change_me_locally --authenticationDatabase admin --file /scripts/seed.mongosh.js
```
Stop / restart: `docker compose stop` → `docker compose start` (then re-run `find()` to confirm data persists).

**Schema** (`scraped_data`): `url` String, `pageTitle` String, `scrapedDate` Date, `headings` [String], `links` [{label, url}], `products` [{name, price, currency, url}], plus `dataSource`, `origin` (`seed`|`user`), `createdAt`, `updatedAt`. Seeding is upsert-based: records are inserted only if that seed URL is missing. Set `SEED_ON_START=false` to turn it off. History marks seed records with a "Seed sample" badge; everything shown comes from MongoDB.

## API
Base: `http://localhost:5000/api` — all responses are JSON `{ success, data | message }`.
| Method | Path | Description | Status codes |
|---|---|---|---|
| GET | `/health` | API + DB status | 200, 503 |
| POST | `/scrape` | Body `{ "url": "https://…" }`; creates and returns simulated record | 201, 400, 503 |
| GET | `/history` | All records, newest first (summary fields) | 200, 503 |
| GET | `/history/:id` | One full record | 200, 400 bad id, 404, 503 |
Unknown routes → 404 JSON.

## Testing
Automated (no database needed): `cd server && npm test` — checks URL validation and deterministic sample data.

Manual checklist: (1) empty submit shows an error; (2) `ftp://x.com`, `abc` show errors; (3) `https://www.flipkart.com` opens Details with headings, links, products; (4) Clear empties the field; (5) History lists it first; (6) View Details opens the right record; (7) `/results/123` shows "Invalid record ID"; (8) `docker compose stop`, reload History → error + "Try again"; start again → works; (9) shrink the window below 640px to check the mobile menu and stacked table; (10) `curl http://localhost:5000/api/health`.

## Troubleshooting
| Problem | Fix |
|---|---|
| `Could not start server: … ECONNREFUSED` | Start MongoDB: `docker compose up -d` |
| `Authentication failed` | URI credentials ≠ `.env` password. If the volume already exists, the old password stays; run `docker compose down -v` (deletes data) and start again |
| Port 27017 in use | Set `MONGO_PORT=27018` in root `.env` and use 27018 in `MONGODB_URI` |
| Browser CORS error | `CLIENT_ORIGIN` in `server/.env` must equal the page origin (e.g. `http://localhost:5173`); restart the server |
| "Cannot reach the server" in UI | Backend not running, or wrong `VITE_API_BASE_URL` (restart Vite after editing `.env`) |
| `docker: command not found` | Install/start Docker Desktop |
