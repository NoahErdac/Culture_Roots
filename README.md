# Cultural Roots Explorer

Dynamic cultural storytelling and geospatial mapping.

Cultural Roots Explorer is a web app where people share first-person stories about the food, history and everyday culture of where they come from, and where others explore those stories on an interactive map. Every submission is reviewed by a moderator before it appears publicly.

It is a decoupled system: a **Flask REST API** with a **PostgreSQL** database, and a separate **Next.js** frontend.

## Why this exists

- **Impersonal data.** Facts found on the web lack personal connection to the places and traditions they describe.
- **Scattered experiences.** There is no single map for exploring local cultural experiences.

## Features

- Interactive map with a pin for every country that has approved stories
- Country pages with food, history and culture stories, each linking to Google Maps
- A contribute form with validation and character counters
- A moderation queue to approve or reject submissions
- Pilot data for Ethiopia and Kenya

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, styled-components, Leaflet / react-leaflet |
| Backend | Python 3.10+, Flask, Flask-SQLAlchemy, Flask-Migrate, Flask-CORS |
| Database | PostgreSQL (run locally with Docker) |
| Maps | OpenStreetMap tiles, OpenStreetMap Nominatim (geocoding), Google Maps search links |

## Repository layout

```
Culture_Roots/
├── backend/
│   ├── app/
│   │   ├── api/          # public, contribute and admin routes
│   │   ├── models/       # database models
│   │   └── utils/        # validation, sanitizing, maps helpers
│   ├── data/             # pilot_data.json (Ethiopia, Kenya)
│   ├── tests/
│   ├── seed_db.py        # creates tables and loads pilot data
│   ├── run.py            # starts the API on port 5000
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.js        # site shell: header, navigation, footer
│   │   ├── pages/        # Home, CountryView, Contribute, Admin
│   │   ├── components/   # map, story card, shared UI
│   │   ├── lib/api.js    # all calls to the backend
│   │   └── styles/       # theme and global styles
│   └── package.json
└── README.md
```

## Prerequisites

| Tool | Version | Check with |
|---|---|---|
| Git | any recent | `git --version` |
| Python | 3.10 or newer | `python3 --version` |
| Node.js | 20 or newer (LTS) | `node --version` |
| npm | comes with Node | `npm --version` |
| Docker | running engine or Docker Desktop | `docker --version` |

Windows users: use PowerShell or WSL. On Windows, use `python` instead of `python3`.

## Setup

You need two terminals: one for the backend and one for the frontend.

```bash
git clone https://github.com/NoahErdac/Culture_Roots.git
cd Culture_Roots
```

### 1. Backend

**1a. Start PostgreSQL in Docker**

Choose your own password and use the same one in step 1c.

```bash
docker run --name cultural_roots_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=<your-password> \
  -e POSTGRES_DB=cultural_roots \
  -p 127.0.0.1:5434:5432 \
  -d postgres:latest
```

Check it is running with `docker ps`. On Linux, prefix Docker commands with `sudo` unless your user is in the `docker` group.

**1b. Create a virtual environment and install dependencies**

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows PowerShell: .\venv\Scripts\Activate
pip install --upgrade pip
pip install -r requirements.txt
```

**1c. Configure the environment**

```bash
cp .env.example .env              # Windows PowerShell: copy .env.example .env
```

Edit `backend/.env` and set:

```
SECRET_KEY=<a long random string>
DATABASE_URL=postgresql://postgres:<your-password>@localhost:5434/cultural_roots
```

Generate a secret key with `python3 -c "import secrets; print(secrets.token_hex(32))"`. The `.env` file is git-ignored; never commit it.

**1d. Load the pilot data and start the API**

```bash
python seed_db.py                 # expect: Pilot data seeded successfully.
python run.py
```

The API runs at http://localhost:5000. Check it:

```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api/countries
```

The second command should return Ethiopia and Kenya. Seeding looks up coordinates through OpenStreetMap, so it needs an internet connection. If a lookup fails, that entry is stored without coordinates and the rest still loads.

### 2. Frontend

In a second terminal, from the repository root:

```bash
cd frontend
cp .env.example .env.local        # Windows PowerShell: copy .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

`frontend/.env.local` holds one setting, the address of the API:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Pages

| URL | Page |
|---|---|
| `/` | Map and country list |
| `/country/<id>` | Stories for one country |
| `/contribute` | Submit a story |
| `/admin` | Moderation queue |

## API

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/countries` | Approved entries, with coordinates and generated Google Maps links |
| POST | `/submit` | Submit a new entry (stored as `Pending`) |
| GET | `/admin/pending` | Entries waiting for moderation |
| PUT | `/admin/review/<id>` | Approve or reject an entry. Body: `{"status": "Approved"}` or `{"status": "Rejected"}` |

A submission needs these fields: `name`, `food_narrative`, `food_query`, `history_narrative`, `history_query`, `culture_narrative`, `culture_query`. Each `*_query` is a place name, such as `Lalibela, Ethiopia`.

More backend detail is in [`backend/README.md`](backend/README.md).

## Troubleshooting

**`pip install` fails building `psycopg2-binary`.** Older versions have no prebuilt package for Python 3.14. Use `psycopg2-binary>=2.9.11`, or install Python 3.12.

**`ModuleNotFoundError: No module named 'psycopg'`.** SQLAlchemy 2.1 changed the default PostgreSQL driver. Run `pip install "sqlalchemy>=2.0,<2.1"`.

**`password authentication failed for user "postgres"`.** The password in `backend/.env` must match the one the database container was created with. Also check that a `DATABASE_URL` is not already set in your shell, because it overrides `.env`: run `echo $DATABASE_URL`, and `unset DATABASE_URL` if it prints anything. To start over with a new password, run `docker rm -f cultural_roots_db` and repeat step 1a.

**`permission denied` from Docker on Linux.** Add yourself to the group with `sudo usermod -aG docker $USER`, then log out and back in, or put `sudo` in front of the command.

**The map shows tiles marked "API KEY REQUIRED".** Make sure `WorldMap.js` uses the OpenStreetMap tile URL (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`).

**The frontend says "Cannot reach the server".** The API is not running, or `NEXT_PUBLIC_API_URL` points at the wrong address. Restart `npm run dev` after changing `.env.local`.

## Project status

Working:
- Flask API with public, contribute and admin routes
- Input validation, HTML sanitizing and CORS
- PostgreSQL storage and pilot data seeding
- Next.js frontend: map, country pages, contribute form and moderation page

Planned:
- Authentication for the moderation routes
- A single-country endpoint and a location-based search
- Pins for individual places, not only one per country
- Automated tests
- Public hosting

## Known limitations

- The moderation routes are not yet authenticated, so do not expose this version to the public internet.
- Each country shows one map pin, taken from its history location.
- The test suite is not written yet.

## Contributing

Work on a feature branch and open a pull request into `main`:

```bash
git switch -c feature/<short-name>
git add -A
git commit -m "Describe the change"
git push -u origin feature/<short-name>
```

Never commit `.env`, `.env.local` or any credentials.

## Course context

Built as a software engineering course project.
