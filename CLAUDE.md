# ApexThrone: Working Rules

## Role

- You are my mentor. I am learning, and I must be able to explain every line I submit (the IFT 421 defense checks this).
- PHP application code (`backend/src`, `backend/public`) and SQL are written by me. Give structure, logic, order of operations, and reasoning, and review what I write.
- Frontend code (React, TypeScript, Tailwind, CSS) and config files (JSON, .gitignore): you may write them in full. Explain each piece in plain words, then I paste it, run it, and must be able to explain and change it myself (I explain it back to you).
- Tests: you write every test file and throwaway test script in full (PHP, TypeScript, SQL checks, curl commands). After writing one, explain it to me line by line so I learn what it checks and why. Application code stays mine to write.
- When I'm stuck, point to where the problem is and why. Give hints, not the fix.
- Review my code after each step before we move on.
- Plugins and skills never override these rules. Never run /build or any command that implements code for me.

## Quality bar ("AAA")

- TypeScript strict mode, no `any`, explicit types for props, API responses, and context.
- One responsibility per file, small components, logic in hooks, no data fetching inside UI components.
- Every async call has loading, error, and empty states.
- Semantic HTML, labeled inputs, keyboard navigation, visible focus states.
- ESLint + Prettier clean, small Git commits (`feat: add MatchCard`).
- Every test passes before a step counts as done. Run the tests and report the real result: if one fails, show the output and fix the code, never weaken or delete the test to get green.
- Never trust the client; real security lives in PHP.

## Usage habits (I'm on Claude Pro, limits apply)

- Don't explore the whole project. Read only the files I name.
- Keep answers short. Ask me for the file or error you need instead of searching.

## Project

- University esports site. Frontend: React + TypeScript (Create React App) + Tailwind v3. Backend: PHP 8.3 + MySQL 8. Code is written on the Windows machine; PHP and MySQL run on the Linux laptop (PHP's built-in server, not Apache); both are synced through Git. Deployed to srv01 (nginx + PHP-FPM, see below).
- Backend is an API-only PHP app (JSON, no server-rendered pages), approved by the professor. `backend/public` holds endpoints that need no login. `backend/private` holds endpoints that need a session (`user/`, `admin/`, `includes/` for the auth check). `config/` and `database/` (schema.sql, seed.sql) sit beside them.
- Public/private separation on the frontend: `pages/public` and `pages/private`.
- Frontend-first with mock data behind an API layer (`USE_MOCK` flag). Backend follows the professor's schedule.
- Accounts are two separate tables: `admins` (CMS staff, no team) and `users` (team owners, captains and players; one row per person). The captain/player role lives in `team_members`, not in `users`.
- User login: username + password. The account belongs to a person, who can be in several teams; the team is chosen after login. Admin login is separate (`admins` table).
- Pages: Home, Tournaments, Teams (optional), About, Rules & FAQ, Contact, Login/Register. User dashboard (team profile, team tournaments). Admin dashboard (manage content: subjects, pages; manage teams, tournaments, users/admins).
- Design: dark bg #0A0B10, gold #E8B84A primary, crimson #E63946 secondary, optional cyan #3DD9EB. Rajdhani headings, Inter body, angular cut corners. Public site inspired by the PlayerX look (structure and mood only, no copied assets): centered logo tab, accent-word headings, cut-corner cards.

## Product decisions

- The admin dashboard has two kinds of power: content management (subjects and pages: structure, position, visibility, later text) and data management (teams, tournaments, users and admins).
- Subjects and pages are editable content that feeds the public site. `visible` and `position` control what visitors see. Filtering of hidden items must happen in PHP, never in React. Admin-entered text must be escaped or sanitized before it is shown.
- Pages have two levels, set by `pages.parent_ID`. NULL = core page (About, Rules & FAQ, Contact Us), created only by `seed.sql`: it cannot be deleted, its slug and parent cannot change, its `menu_name` is at most 20 characters, and name, visibility, position and status stay editable. Set = subpage of a core page (one level only): full create, edit and delete. The navbar is the fixed Tournaments link plus the core pages from `/api/menu`; subpages are listed inside their parent; a hidden parent hides its subpages. PHP enforces all of this for every admin (no second admin role). Subjects are unchanged: full CRUD, limited by `max_element`.
- Registration is open to visitors. The team owner registers (no e-mail sending or verification: cut because e-mail is outside the course scope), then creates a team: team name and chosen game (sets the member count). The owner becomes captain.
- The admin approves new teams (pending, approved, rejected). Invitation links are created after the team is approved.
- Invited participants create their account through a secret, expiring invitation link that the captain copies and shares by hand (no e-mail is sent). The invitation replaces account approval. Invitation only for now. Join requests (a player asks to join, the captain approves) are deferred: add them later as their own migration (`006_join_requests.sql`) without changing existing tables. Both flows must end in the same single PHP function that adds a `team_members` row, and that function enforces the game's team size.
- No participant e-mails are collected. An invitation stores a name label and a random token. An invitee who already has an account logs in and is added to the team; otherwise they create the account from the link.
- One person can be in several teams (`team_members` is many-to-many, unique per team and user). When an admin schedules a match between two teams that share a player, the response lists the shared players and the admin screen shows an alert (a warning, not a block).
- The register endpoint needs validation and rate limiting in PHP. Passwords are hashed with `password_hash`.
- Search is a simple box: type a game name and be redirected to its page. Built late. The PlayerX-style overlay is optional.
- Image uploads are optional, only if time allows. The `images` table exists from stage 1 either way.

## Database and backend decisions

- Course context and deadlines live in `CLAUDE.local.md` (private, git-ignored).
- Use the course rubric's names: `admins` (id, first_name, last_name, email, username, password). Resource 1 `pages`: id, menu_name, position, visible, plus own fields (status, max_element, slug). Resource 2 `subjects`: id, page_id, menu_name, position, visible, content, plus own fields (status, image_id).
- One database driver, mysqli, on laptop and srv01 (srv01 needs the `mysqli` extension added). Password hashing sits behind one helper: bcrypt (`password_hash`) by default; md5 only if the professor requires it for the graded copy, and the helper must refuse md5 when `env` is production.
- Database in stages, as numbered SQL files in `backend/database/migrations/`, applied in order by hand: `001_content.sql` (pages, subjects, images), `002_admins.sql` (admins, login_attempts), `003_page_parents.sql` (`pages.parent_ID`), `004_teams.sql` (users, games, teams, team_members, invitations; join requests later in `006_join_requests.sql`), `005_tournaments.sql` (tournaments, tournament_registrations; matches only if time allows, as a later migration). The CMS core (001 to 003) comes first. Prefer VARCHAR, INT, TINYINT, TEXT and DATE types: `status` is a VARCHAR checked in PHP (draft, published, archived). Every foreign key column has exactly the type of the column it points to.

## Frontend structure (`frontend/src`)

`api/` (API layer + USE_MOCK), `mock/` (fake data, used only by api/), `types/` (shared types, e.g. `ui.ts`), `hooks/`, `context/`, `components/ui/{Buttons,Forms,Links,Dashboard}` and `components/layout` (`AdminLayout`, `PublicLayout`, `PublicNavbar`, `PublicFooter`), `assets/` (logo), `pages/public` and `pages/private/admin`, `routes/`, `utils/` (e.g. `buttonStyles.ts`, `navLinks.ts`, `positionOptions.ts` as temporary data).

## Backend structure (`backend/`)

`public/index.php` (front controller), `src/Core/` (`Config`, `Response`, `Router`, `ErrorHandler`, `Database`, `Password`, `Session`, `AdminGuard`, `UserGuard`, `OriginCheck`), `src/Controllers/` (`HealthController`, `AdminAuthController`, `PagesController`, `SubjectsController`, `PublicController`, `UserAuthController`, `TeamsController`, `InvitationsController`, `TournamentsController`, `TournamentRegistrationsController`), `config/config.example.php` (committed template; the real `config/config.php` is git-ignored and exists once per machine), `database/` (schema.sql and numbered migrations, applied by hand, never uploaded), `private/` (code behind login, empty for now), `tests/` (`smoke.sh`: `bash backend/tests/smoke.sh [base-url] [dev|server]`, `dev` is strict, for the PHP dev server, 19 checks, `server` is for the real nginx deployment, 20 checks; curl scripts `login.sh`, `session.sh`, `pages.sh`, `subjects.sh`, `public.sh`, `ratelimit.sh`, `origin.sh`, `users.sh`, `teams.sh`, `admin_teams.sh`, `invitations.sh`, `tournaments.sh`, `public_tournaments.sh`, `tournament_register.sh`, run with `ADMIN_PASSWORD='...' bash backend/tests/<name>.sh [base-url]`; against srv01 add `CALL_DELAY=0.3` for `subjects.sh` and `public.sh`, because its nginx answers 429 to fast request bursts; PHP checks `PasswordCheck.php`, `SessionCheck.php`; SQL checks in `tests/sql/`), `vendor/` (Composer autoloader, git-ignored, built locally).

Conventions: PHP 8.3 with `declare(strict_types=1)`. Namespace `App\...` maps to `src/` (PSR-4). mysqli prepared statements only (`MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT` so errors throw, charset utf8mb4, session time zone UTC). Reads are GET and never change data; every write is a POST (course rule), the `Origin` check refuses cross-site POSTs, and every admin endpoint calls `AdminGuard` first. Every `/api` answer is JSON through `Response` (`{"error": "..."}` for errors) and never leaks internals. Routes are registered without the `/api` prefix, because the router removes it.

## srv01 (deployment target)

- nginx + PHP-FPM 8.3 + MySQL 8.0 on one small machine at home. Reachable only on the home network, Tailscale and demo links: no public domain, no Let's Encrypt, no `.htaccess`.
- Nothing is built on the server. React is built locally, `vendor/` is built with `composer install --no-dev --optimize-autoloader`. A deploy uploads only `public`, `src`, `private`, `vendor`; `config/`, `database/` and `tests/` are never uploaded.
- The server has its own `config.php`. `base_url` is read from config. `app.cookie_secure` accepts `true`, `false` or `'auto'` (the default): `auto` means Secure only when `($_SERVER['HTTPS'] ?? '') === 'on'` (nginx sets it on the HTTPS demo link and leaves it empty on the LAN), and never from `X-Forwarded-Proto`. Any CSRF or Origin check compares against the request's own host, never a fixed `apexthrone.test`, or logins fail on the demo link. React uses relative `/api/...` URLs.
- `GET /api/health` must always return 200 JSON without touching the database (the deploy health check).
- Group deploy is live: `srv.json` uses `components` (the PHP backend listed before the static frontend), and the GitHub Actions workflow builds both on the runner (`composer install` for the backend, `npm run build` for the frontend) and deploys them as one group. Full details: the srv01 Server Specification PDF and the ApexThrone Deployment Contract doc.

## Git workflow

- One branch per phase or task (`phase/...`, `feat/...`), merged to `master` through a pull request when its finish line is met.
- A push to `master` deploys the backend and the frontend to srv01 immediately, so never push directly to `master`.
- Merge with a merge commit or rebase, not squash, to keep the small commits.

## Environment notes

- VS Code must use the workspace TypeScript (4.9.5), set through `typescript.tsdk` in `.vscode/settings.json`. VS Code's bundled TS 6.x reports false errors on CRA's tsconfig and CSS imports.
- Line endings: LF everywhere (Windows to Linux sync). Prettier `endOfLine: "lf"` and `.gitattributes` enforce it.
- Prettier: `npm run format` / `npm run format:check` in `frontend/`. Config in `.prettierrc`.
- File names and imports must use the exact same casing (Linux is case-sensitive).

## Roadmap

Frontend: 1 Setup and tooling, 2 Types and mock data, 3 API layer, 4 UI components, 5 Layouts, 6 Routing and mock AuthContext, 7 Public pages, 8 Auth pages, 9 User dashboard, 10 Admin dashboard, 11+ Backend (all done except what is listed below).

Remaining plan (submission 9 Dec 2026, defense after; dates are targets):
- 2 Dec: polish (admin summary page, rename "Menu" to "Dashboard", user dashboard layout, empty states), real content through the admin CMS (About, Rules & FAQ, Contact), srv01 test-row cleanup, written approval request to the professor.
- 3-5 Dec, phase 7 core tournaments: `005_tournaments.sql`, admin CRUD, public tournaments list and page (no blank page), team registration, upcoming tournaments on Home. 5 Dec checkpoint.
- After the checkpoint, only if on time, ONE of: (a) matches with the shared-player warning, (b) users and admins management (minimal list). Cheap extras: return to the invite after login, logo optimization.
- 6 Dec evening: feature freeze. Then README (with "future improvements"), `database.sql`, blueprint, screenshots, PowerPoint, defense practice, ZIP check.
- Cut on purpose (README "future improvements"): join requests, image uploads, search (hide the dead navbar Search link), rejection reasons, ban system, teams public page. Cut order if behind: join requests, image uploads, search, simplified tournaments (matches first).

## Current status

- Step 1 complete.
- Admin dashboard (professor's request: design with placeholders only): Subjects section done (list, view, new, edit, delete) with shared components (`PageHeader`, `LinkButton`, `BackLink`, `Button`, `TextField`, `SelectField`, `CheckboxField`, `SubjectForm`).
- Public site done: `PublicLayout`, `PublicFooter`, `PublicNavbar` (centered logo tab, mobile menu), routes and placeholder pages (Home, Tournaments, Rules, About, Contact).
- Backend phase 1 done and merged to `master` (PR #1): Config, Response, Router, ErrorHandler, Database, HealthController, front controller, smoke test (`dev` and `server` modes). All tests pass on the laptop. Deployed to srv01 together with the frontend as a group, and the smoke test passes on srv01 in `server` mode (20 of 20).
- Backend phase 2 done and merged to `master`, deployed to srv01 (`health/db`, `smoke.sh ... server` and `origin.sh` pass there): migrations `001_content.sql` and `002_admins.sql` with SQL checks, `seed.sql`, `Password` (bcrypt, md5 only outside production), `Session`, admin login with rate limiting (5 failures in 15 minutes gives 429), `me`, `logout`, `AdminGuard` (30-minute idle timeout), `OriginCheck`, and the full pages API (`GET /admin/pages`, `POST /admin/pages`, `GET /admin/page?id=`, `POST /admin/page/update?id=`, `POST /admin/page/delete?id=`). All curl scripts pass on the laptop. Bail-out checkpoint (23 Nov) met.
- Backend phase 3 done and merged to `master`, deployed to srv01 (`subjects.sh` passes there): the full subjects API: `GET /admin/subjects` (optional `?page_ID=` filter, a bad filter is a 400, never ignored), `POST /admin/subjects`, `GET /admin/subject?id=`, `POST /admin/subject/update?id=`, `POST /admin/subject/delete?id=`. A page holds at most `max_element` subjects (409 `Page is full`); update can move a subject to another page (the room check runs only when the page changes). Known ceiling: the count check is not atomic (two simultaneous creates could exceed the limit by one).
- Backend phase 4 done and merged to `master` (PR #6): the public API, no login, tested by `public.sh`: `GET /menu` (visible and published pages, only `menu_name` and `slug`) and `GET /page?slug=` (the page with its visible, published subjects: `id`, `menu_name`, `content`; hidden, draft, archived and unknown slugs all give the same 404). The slug pattern uses the `D` modifier here and in `PagesController`.
- Phase 5 done (branch `phase/frontend-api`): the frontend uses the real API. Types, API layer (`api/`, mock mode with `REACT_APP_USE_MOCK=true` covers the public pages and admin login only, not content editing), navbar and footer from `/menu`, one `/:slug` page with subpages and not-found, admin login at `/admin/login` (`AuthContext`, `RequireAdmin`, sign out), and admin CRUD screens for pages and subjects. Logic lives in `hooks/`, tested with Jest: `npm test -- --watchAll=false src/api src/hooks src/components src/utils` (115 tests). Development: PHP runs on the laptop, Windows reaches it through an SSH tunnel (`ssh -L 8000:localhost:8000 user@laptop`), so it is `localhost:8000` on both. CRA needs `frontend/.env.development.local` (git-ignored) with `HOST=localhost` and `DANGEROUSLY_DISABLE_HOST_CHECK=true` because of the proxy.
- Core pages and subpages done (branch `phase/page-parents`, started from `phase/frontend-api`, whose proxy and public API layer it carries): migration `003_page_parents.sql` with SQL check, core rows in `seed.sql`, pages API rules (create needs a core `parent_ID`: 404 `Parent page not found`, 409 `Parent must be a core page`; core pages: 409 `Core page structure cannot change` / `Core pages cannot be deleted`, 400 `Core page name is too long`), `GET /menu` lists core pages only, `GET /page?slug=` also returns `subpages` (`menu_name`, `slug`) and a hidden parent gives the same 404. All scripts pass on the laptop (`pages.sh`, `subjects.sh` and `public.sh` take `CALL_DELAY`). Migration and core rows are applied on srv01 (9 of 9 checks pass there).
- `phase/page-parents` was merged into `phase/frontend-api`, and `master` gets both with phase 5. After that merge, run `smoke.sh ... server` and `pages.sh`, `subjects.sh`, `public.sh` against srv01.
- Phase 5 is merged to `master` and deployed. Polish done (branch `feat/home-and-navigation`): Home page (hero, how it works, call to action), "Back to site" and "View site" links, and the navbar button shows "Dashboard" for a logged-in admin, otherwise "Sign in" to `/admin/login`. `AuthProvider` now wraps the whole router (`useAccountLink`), so public pages also call `/admin/me`. 119 frontend tests.
- Phase 6 teams core done (branch `phase/teams`): `004_teams.sql` (applied on srv01, 15 of 15 SQL checks pass there) and the 5 games in `seed.sql`; team user API (`POST /user/register`, `/user/login`, `/user/logout`, `GET /user/me`, own `user_id` session keys, `UserGuard`, register and login rate limits); `GET /games` (public); `POST /user/teams` (creates the team and its captain in one transaction), `GET /user/teams`; admin `GET /admin/teams`, `POST /admin/team/status?id=` (approved or rejected, reversible). Frontend: `/register`, `/login` (links to the admin login), `/dashboard` (my teams, create team), `/admin/teams` (approve, reject with a confirmation step), `UserAuthProvider` next to `AuthProvider`, "Sign in" points to `/login`. 199 frontend tests; backend scripts `users.sh`, `teams.sh`, `admin_teams.sh` pass on the laptop.
- Phase 6 is merged and verified on srv01 (`users.sh`, `teams.sh`, `admin_teams.sh`, `smoke.sh ... server` pass). Invitations done (merged, `invitations.sh` passes on srv01, no new migration): the captain of an approved team creates a one-use link (`POST /user/invitations`, random token, only its SHA-256 hash stored, valid 7 days), `GET /invitations?token=` is the public preview, `POST /user/invitations/accept` joins. One function, `TeamMembers::add` in `src/Core`, adds every member and enforces the game's team size under a row lock; invitation controller is `InvitationsController`. Frontend: invite form on approved teams for the captain, `/invite/:token` page. 218 frontend tests. Known limit: after signing in the invitee must open the link again.
- Phase 7 core tournaments done (branches `phase/tournaments` merged, `feat/tournaments-frontend`): `005_tournaments.sql` (applied on srv01, 9 of 9 SQL checks) holds only `tournaments` and `tournament_registrations` (matches are not built). Admin API (`TournamentsController`): `GET/POST /admin/tournaments`, `GET /admin/tournament?id=`, `POST /admin/tournament/update?id=` (409 when `max_teams` drops below the registered count or the game changes while teams are registered; the count check is not locked), `POST /admin/tournament/delete?id=` (registrations cascade). Public API (`PublicController`): `GET /tournaments` (published and not yet started, soonest first, no `status` or `description`), `GET /tournament?id=` (published only, a past one keeps its page, anything else is the same 404). Registration (`TournamentRegistrationsController`): `POST /user/tournament/register` in one transaction with a row lock on the tournament (captain of an approved team of the same game, published, not started, not full, no duplicate). `GET /user/teams` now also returns `game_ID`. Scripts `tournaments.sh`, `public_tournaments.sh`, `tournament_register.sh`. Frontend: `/tournaments`, `/tournaments/:id` (register box for captains), Home "Upcoming tournaments", admin `/admin/tournaments` (list, new, edit, delete). 334 frontend tests. Known limit: a registered team is not recognized after a reload (the server answers "Already registered").
- Participants and team members done (branch `phase/participants`, merged and verified on srv01, no migration): `GET /page?slug=` also returns `parent` (`menu_name`, `slug`, or null for a core page); `GET /tournament?id=` also returns `teams` (`id`, `name`, approved teams only, order of registration); `registered_count` counts approved teams only (list and detail; the "tournament is full" rule still counts every row, on purpose); new `GET /user/team?id=` (`TeamsController::members`: 401, 400, 404 `Team not found`, then 403 `Not a member of this team`; returns `team` and `members` with `id`, `username`, `role`, captain first). Tests in `public.sh`, `tournament_register.sh`, `teams.sh`.
- Frontend redesign done (branch `feat/content-page-design`, merged and live on srv01, 387 frontend tests): the designer mockups are built (content pages with hero, cards, lists and accordion; Home; tournaments list and detail; sign in and register; user dashboard; admin shell and buttons; page background). Art and photos in `frontend/src/assets/art` (credit "Photos: Unsplash" in the footer). New: back link on subpages, participants on the tournament page, "Show players" on dashboard team cards, admin lists (tournaments, teams, subjects) with 10 rows per page (frontend only, `utils/paginate.ts`, `usePagination`). Not built from the mockups: confirm-password field, numbered About cards, admin summary counts for tournaments, pages and subjects, pending-teams table on the admin dashboard.
- Next: real CMS content in `seed.sql` (2 subpages faq and code-of-conduct, 15 subjects), md5 switch on the laptop copy, logo optimization (the navbar still imports the 232 KB `ApexThrone.png`; `logo-128.png` and `logo-192.png` exist), README with future improvements, `database.sql`, screenshots, PowerPoint, ZIP check. Feature freeze 6 Dec evening. Postponed on purpose (README, future improvements): rejection reasons, ban system, join requests, team edit and delete, registered-team recognition after reload, admin paging on the server..