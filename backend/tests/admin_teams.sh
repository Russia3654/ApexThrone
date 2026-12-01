#!/usr/bin/env bash
# Checks for GET /api/admin/teams and POST /api/admin/team/status?id=
# Run from the project root:
#   ADMIN_PASSWORD='your-dev-password' bash backend/tests/admin_teams.sh [base-url]
# Needs the PHP server running, the seed admin, migration 004 and the games.
# It registers 1 test user (register allows 5 per 15 minutes). Clean up before running again, teams first:
#   DELETE FROM teams WHERE name LIKE 'Test Team %';
#   DELETE FROM users WHERE username LIKE 'test\_%';
#   DELETE FROM login_attempts WHERE identifier = 'register:' OR identifier = 'admin' OR identifier LIKE 'user:%';

BASE="${1:-http://localhost:8000}"
PASS_OK="${ADMIN_PASSWORD:?set ADMIN_PASSWORD to the seed admin password}"
failures=0
body=$(mktemp)
admin=$(mktemp)    # the admin's "browser"
user=$(mktemp)     # the team captain's "browser"
trap 'rm -f "$body" "$admin" "$user"' EXIT

check() {
    if [ "$2" = "1" ]; then echo "PASS - $1"; else echo "FAIL - $1"; failures=$((failures + 1)); fi
}

# request <cookie jar or ''> <method> <path> [body] [origin] : sets $code, fills $body
request() {
    sleep "${CALL_DELAY:-0}"
    extra=()
    if [ -n "$1" ]; then extra+=(-b "$1" -c "$1"); fi
    if [ -n "$5" ]; then extra+=(-H "Origin: $5"); fi
    code=$(curl -s -o "$body" -w '%{http_code}' "${extra[@]}" \
        -X "$2" -H 'Content-Type: application/json' --data "$4" "$BASE/api$3")
}
status_is() { [ "$code" = "$1" ] && echo 1 || echo 0; }
has() { grep -qF -- "$1" "$body" && echo 1 || echo 0; }
# row : the JSON object of our test team inside the answer
row() { grep -Eo '\{[^{}]*\}' "$body" | grep -F "\"name\":\"$team_name\""; }
row_has() { row | grep -qF -- "$1" && echo 1 || echo 0; }
# set_status <body> : the admin changes our team
set_status() { request "$admin" POST "/admin/team/status?id=$team_id" "$1"; }

suffix="$(date +%s)$((RANDOM % 1000))"
captain="test_a$suffix"
team_name="Test Team $suffix"
creds="{\"username\":\"$captain\",\"password\":\"test-password-123\"}"

# ---- setup: a captain with a new (pending) team
request '' GET /games
game_id=$(grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2)
request '' POST /user/register "$creds"
if [ "$code" = 429 ]; then echo 'FAIL - register limit still active: run the clean-up lines in the header'; exit 1; fi
request "$user" POST /user/login "$creds"
request "$user" POST /user/teams "{\"name\":\"$team_name\",\"game_ID\":${game_id:-1}}"
check 'setup: the captain created a team' "$(status_is 201)"
team_id=$(grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2)
if [ -z "$team_id" ]; then echo 'FAIL - setup failed, stopping'; exit 1; fi

# ---- 1. only an admin gets in
request '' GET /admin/teams
check 'list without a login answers 401' "$(status_is 401)"
request "$user" GET /admin/teams
check 'a team user cannot list teams (401)' "$(status_is 401)"
request "$user" POST "/admin/team/status?id=$team_id" '{"status":"approved"}'
check 'a team user cannot approve their own team (401)' "$(status_is 401)"

request "$admin" POST /admin/login "{\"username\":\"admin\",\"password\":\"$PASS_OK\"}"
check 'admin login answers 200' "$(status_is 200)"

# ---- 2. the list
request "$admin" GET /admin/teams
check 'list answers 200' "$(status_is 200)"
check 'list returns a "teams" array' "$(has '"teams":[')"
check 'our team is in the list' "$([ -n "$(row)" ] && echo 1 || echo 0)"
check 'it is still pending (the refused requests changed nothing)' "$(row_has '"status":"pending"')"
check 'it shows the owner username' "$(row_has "\"owner\":\"$captain\"")"
check 'it shows the game name' "$(row_has '"game_name":"')"
check 'it has a numeric id' "$(row_has "\"id\":$team_id")"
check 'no password or hash is sent' "$([ "$code" = 200 ] && ! grep -Eq 'password|\$2y\$' "$body" && echo 1 || echo 0)"

# ---- 3. bad requests
request "$admin" POST '/admin/team/status' '{"status":"approved"}'
check 'a missing id answers 400' "$(status_is 400)"
request "$admin" POST '/admin/team/status?id=abc' '{"status":"approved"}'
check 'a text id answers 400' "$(status_is 400)"
request "$admin" POST '/admin/team/status?id=0' '{"status":"approved"}'
check 'id 0 answers 400' "$(status_is 400)"
set_status 'not json';              check 'a body that is not JSON answers 400' "$(status_is 400)"
set_status '{}';                    check 'a missing status answers 400' "$(status_is 400)"
set_status '{"status":"hacked"}';   check 'an unknown status answers 400' "$(status_is 400)"
set_status '{"status":"pending"}';  check 'the admin cannot set pending (400)' "$(status_is 400)"
set_status '{"status":1}';          check 'a number as status answers 400' "$(status_is 400)"
set_status '{"status":true}';       check 'true as status answers 400' "$(status_is 400)"
request "$admin" POST '/admin/team/status?id=999999999' '{"status":"approved"}'
check 'an unknown team answers 404' "$(status_is 404)"
check 'and says "Team not found"' "$(has 'Team not found')"
request "$admin" POST "/admin/team/status?id=$team_id" '{"status":"approved"}' 'http://evil.example'
check 'a cross-site approval answers 403' "$(status_is 403)"
request "$admin" GET "/admin/team/status?id=$team_id"
check 'GET on the status route is refused (not 200)' "$([ "$code" != 200 ] && echo 1 || echo 0)"
request "$user" GET /user/teams
check 'after all that the team is still pending' "$(has '"status":"pending"')"

# ---- 4. approve, then reject
set_status '{"status":"approved"}'
check 'approve answers 200' "$(status_is 200)"
check 'it returns the new status' "$(has '"status":"approved"')"
check 'it returns the team name' "$(has "\"name\":\"$team_name\"")"
set_status '{"status":"approved"}'
check 'approving twice still answers 200 (not 404)' "$(status_is 200)"
request "$user" GET /user/teams
check 'the captain sees "approved"' "$(has '"status":"approved"')"
set_status '{"status":"rejected"}'
check 'reject answers 200' "$(status_is 200)"
request "$user" GET /user/teams
check 'the captain sees "rejected"' "$(has '"status":"rejected"')"

echo
echo "Clean up: DELETE FROM teams WHERE name LIKE 'Test Team %'; DELETE FROM users WHERE username LIKE 'test\\_%';"
if [ "$failures" -eq 0 ]; then echo 'ALL CHECKS PASSED'; exit 0; fi
echo "$failures CHECK(S) FAILED"; exit 1
