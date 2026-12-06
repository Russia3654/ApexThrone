# ApexThrone

A university esports site. Visitors read the site and see the tournaments, team owners register and
create teams, captains invite players with a secret link, and an admin runs the content, the teams
and the tournaments.

- **Content management:** pages and subjects edited by an admin feed the public site.
- **Teams:** registration, team creation with admin approval, invitation links with a label per player.
- **Tournaments:** public list and page with a countdown, registration by the captain of an approved team.

Frontend: React + TypeScript + Tailwind. Backend: a PHP 8.3 JSON API on MySQL 8. No framework.

## Screenshots

| Home                                     | Tournaments                                                |
| ---------------------------------------- | ---------------------------------------------------------- |
| ![Home page](docs/screenshots/home.webp) | ![Upcoming tournaments](docs/screenshots/tournaments.webp) |

| A tournament page                                                   | User dashboard                                     |
| ------------------------------------------------------------------- | -------------------------------------------------- |
| ![Tournament page with countdown](docs/screenshots/tournament.webp) | ![User dashboard](docs/screenshots/dashboard.webp) |

![Admin dashboard with pending teams](docs/screenshots/admin-dashboard.png)

## Tech stack

| Part     | What                                                                                         |
| -------- | -------------------------------------------------------------------------------------------- |
| Frontend | React 19, TypeScript (strict), Tailwind CSS 3, React Router, Jest and Testing Library        |
| Backend  | PHP 8.3, mysqli (prepared statements only), one front controller, no Composer, no autoloader |
| Database | MySQL 8, numbered SQL migrations applied by hand                                             |
| Hosting  | nginx + PHP-FPM on a small home server, deployed by GitHub Actions                           |

The backend loads every class file with `require_once` in `backend/public/index.php`. A new class
needs one line there.

## Project structure

```
frontend/src
  api/          the API layer: every fetch call lives here
  hooks/        logic and data loading (loading, error and empty states)
  components/   ui (buttons, forms, dashboard, tournaments, home) and layout
  pages/        public pages and pages/private (user area and admin)
  types/        shared types for props and API answers
  utils/        small pure helpers, each with a test

backend
  public/index.php          the front controller: routes, one entry point
  src/Public/Core/          Config, Database, Response, Router, ErrorHandler, Password, Session, OriginCheck
  src/Public/Controllers/   endpoints that need no login (health, menu, pages, games, tournaments)
  src/Private/Core/         AdminGuard, UserGuard, TeamMembers (the one function that adds a member)
  src/Private/Controllers/  User/ (account, teams, invitations, registrations) and Admin/ (pages, subjects, teams, tournaments)
  config/                   config.example.php (the real config.php is never committed)
  database/                 migrations 001 to 006, seed_md5.sql, seed_bcrypt.sql
  tests/                    smoke.sh, curl scripts, PHP checks, SQL checks
```

One rule keeps the sections clean: `Private` may use `Public`, never the other way round.

## Run it

You need PHP 8.3 with the `mysqli` extension, MySQL 8, and Node 18 or later for the frontend.

**1. Database.** Create the database and load the migrations in order, then the seed:

```bash
mysql -u root -p -e "CREATE DATABASE apexthrone CHARACTER SET utf8mb4;"
cat backend/database/migrations/00*.sql backend/database/seed_md5.sql | mysql -u root -p apexthrone
```

**2. Backend config.** Copy `backend/config/config.example.php` to `backend/config/config.php`, then fill
in the database user and password. For the graded copy set `'password_algo' => 'md5'` and keep
`'env' => 'development'`. The code refuses md5 when `env` is `production`; use `bcrypt` and
`seed_bcrypt.sql` for a real deployment.

**3. Start the API:**

```bash
cd backend
php -S localhost:8000 -t public
```

**4. Start the frontend** (it sends `/api` calls to `localhost:8000` through the `proxy` setting):

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:3000`.

## Demo accounts

| Role  | Username    | Password         |
| ----- | ----------- | ---------------- |
| Admin | `admin`     | `admin`          |
| User  | `demo_alex` | `Demo_password!` |

`demo_sam`, `demo_jordan`, `demo_riley` and `demo_casey` use the same password. These accounts exist only
in the demo data. The md5 hashing of the graded copy is a course requirement, not a recommendation.

## Features

- Public site: menu and pages from the CMS (subpages, collapsible FAQ), tournaments list, tournament page
  with date, game, places, participants, countdown and suggestions. A finished tournament shows "Finished"
  and cannot be entered.
- Accounts: registration and login for users, a separate login for admins, sessions with an idle timeout.
- Teams: the owner creates a team for a game and becomes captain, an admin approves or rejects it.
- Invitations: the captain creates a one-use link for an approved team (valid 7 days, only the hash of the
  token is stored). The invited player signs in or registers from the link and joins. The captain gives each
  invitation a label, such as a nickname, shown in the member list.
- Tournaments: the captain of an approved team of the same game registers the team (places, duplicates and
  start date are checked in one transaction).
- Admin dashboard: pages, subjects, teams and tournaments.

## Security

- Every query is a prepared mysqli statement. Output from the admin is shown as text, never as HTML.
- Passwords are hashed through one helper (`password_hash` by default).
- Login and register are rate limited (5 attempts per 15 minutes), and login errors never say which part was wrong.
- Every write is a POST, and an `Origin` check refuses cross-site POSTs.
- Every admin endpoint calls `AdminGuard` first, every user endpoint `UserGuard`. Hidden or draft content is
  filtered in PHP, never in React.
- The `?next=` redirect after sign in accepts only an invitation path (a 64-character hex token).
- Invitation tokens are random, and only their SHA-256 hash is stored.

## API

All answers are JSON. Errors are `{"error": "..."}`. Reads are GET, every write is POST.

| Area          | Endpoints                                                                                                         |
| ------------- | ----------------------------------------------------------------------------------------------------------------- |
| Public        | `GET /health`, `/menu`, `/page?slug=`, `/games`, `/tournaments`, `/tournament?id=`, `/invitations?token=`         |
| User account  | `POST /user/register`, `/user/login`, `/user/logout`, `GET /user/me`                                              |
| User teams    | `POST /user/teams`, `GET /user/teams`, `GET /user/team?id=`, `POST /user/invitations`, `/user/invitations/accept` |
| Registrations | `POST /user/tournament/register`, `GET /user/tournaments`                                                         |
| Admin account | `POST /admin/login`, `/admin/logout`, `GET /admin/me`                                                             |
| Admin content | `/admin/pages`, `/admin/page`, `/admin/subjects`, `/admin/subject` (list, show, create, update, delete)           |
| Admin data    | `GET /admin/teams`, `POST /admin/team/status?id=`, `/admin/tournaments`, `/admin/tournament` (CRUD)               |

## Tests

```bash
cd frontend
npm test -- --watchAll=false          # React: components, hooks, utilities
npm run format:check                  # Prettier
```

```bash
bash backend/tests/smoke.sh http://localhost:8000 dev                 # 19 checks
ADMIN_PASSWORD='admin' bash backend/tests/teams.sh http://localhost:8000   # and the other scripts
php backend/tests/PasswordCheck.php
php backend/tests/SessionCheck.php
```

The curl scripts that register users leave test rows and the register limit applies, so each script's
header lists the cleanup lines to run between runs. `backend/tests/sql/seed_check.sql` checks the seeded data.

## Deployment

The project runs on a small server at home (nginx + PHP-FPM, MySQL 8). A push to `master` builds the
frontend and deploys both parts as one group through GitHub Actions; the backend needs no build. The
server keeps its own `config.php`, and `database/`, `tests/` and `config/` are never uploaded.

## Future improvements

- Join requests (a player asks to join, the captain approves), as a new migration.
- Matches and a warning when two teams share a player; a winner on finished tournaments.
- Management of users and admins, a ban system, rejection reasons for teams.
- Team edit and delete, a public teams page, search, image uploads.
- Server-side paging for long lists, locks on the few counters that are checked without one.
- Recognising a registered team after a page reload.
- Routing that works on any web server without a rewrite rule.

## Credits

Photos are from Unsplash (names in `frontend/src/assets/art/README.md`). Game art belongs to Riot Games,
Epic Games and Valve and is used for a non-commercial university project. The look of the public site is
inspired by PlayerX; no assets were copied.
