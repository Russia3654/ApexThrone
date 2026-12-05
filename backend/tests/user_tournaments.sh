#!/usr/bin/env bash
# Checks for the two endpoints behind the user area:
#   GET /api/user/tournaments          (the tournaments my teams are registered for, login needed)
#   GET /api/tournaments?past=1        (public: tournaments that already started, newest first)
# Run from the project root:
#   ADMIN_PASSWORD='your-dev-password' bash backend/tests/user_tournaments.sh [base-url]
# Needs the PHP server running, the seed admin, migrations 004 and 005 and at least 1 game.
# It registers 2 test users (register allows 5 per 15 minutes), creates 2 teams and 3 tournaments.
# The tournaments are deleted at the end. Clean up the rest before running again, teams first:
#   DELETE FROM teams WHERE name LIKE 'Test Team %';
#   DELETE FROM users WHERE username REGEXP '^test_[a-z][0-9]+$';
#   DELETE FROM login_attempts WHERE identifier = 'register:' OR identifier = 'admin' OR identifier LIKE 'user:%';

BASE="${1:-http://localhost:8000}"
PASS_OK="${ADMIN_PASSWORD:?set ADMIN_PASSWORD to the seed admin password}"
failures=0
body=$(mktemp)
admin=$(mktemp)
captain=$(mktemp)
outsider=$(mktemp)
trap 'rm -f "$body" "$admin" "$captain" "$outsider"' EXIT

check() {
    if [ "$2" = "1" ]; then echo "PASS - $1"; else echo "FAIL - $1"; failures=$((failures + 1)); fi
}

# request <cookie jar or ''> <method> <path> [body] : sets $code, fills $body
request() {
    sleep "${CALL_DELAY:-0}"
    extra=()
    if [ -n "$1" ]; then extra+=(-b "$1" -c "$1"); fi
    code=$(curl -s -o "$body" -w '%{http_code}' "${extra[@]}" \
        -X "$2" -H 'Content-Type: application/json' --data "$4" "$BASE/api$3")
}
status_is() { [ "$code" = "$1" ] && echo 1 || echo 0; }
has() { grep -qF -- "$1" "$body" && echo 1 || echo 0; }
lacks() { [ "$(has "$1")" = 0 ] && echo 1 || echo 0; }
id_of() { grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2; }
creds() { echo "{\"username\":\"$1\",\"password\":\"test-password-123\"}"; }
cup() { echo "{\"name\":\"$1\",\"game_ID\":$2,\"description\":\"$3\",\"start_date\":\"$4\",\"max_teams\":$5,\"status\":\"$6\"}"; }

suffix="$(date +%s)$((RANDOM % 1000))"
cap_name="test_c$suffix"
out_name="test_o$suffix"
name_a="Test Cup A $suffix"     # published, future
name_p="Test Cup P $suffix"     # published, already started
name_d="Test Cup D $suffix"     # draft, future

# ---- 1. no login
request '' GET /user/tournaments
check 'my tournaments without a login answers 401' "$(status_is 401)"

# ---- setup
request "$admin" POST /admin/login "{\"username\":\"admin\",\"password\":\"$PASS_OK\"}"
check 'setup: admin logged in' "$(status_is 200)"
request '' GET /games
g=$(grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2)
check 'setup: a game exists' "$([ -n "$g" ] && echo 1 || echo 0)"
request '' POST /user/register "$(creds "$cap_name")"
if [ "$code" = 429 ]; then echo 'FAIL - register limit still active: run the clean-up lines in the header'; exit 1; fi
check 'setup: the captain registered' "$(status_is 201)"
request '' POST /user/register "$(creds "$out_name")"
check 'setup: the outsider registered' "$(status_is 201)"
request "$captain" POST /user/login "$(creds "$cap_name")"
request "$outsider" POST /user/login "$(creds "$out_name")"
request "$captain" POST /user/teams "{\"name\":\"Test Team 1 $suffix\",\"game_ID\":$g}"
t1=$(id_of)
request "$outsider" POST /user/teams "{\"name\":\"Test Team 2 $suffix\",\"game_ID\":$g}"
t2=$(id_of)
if [ -z "$t1" ] || [ -z "$t2" ]; then echo 'FAIL - team setup failed, stopping'; exit 1; fi
for t in "$t1" "$t2"; do request "$admin" POST "/admin/team/status?id=$t" '{"status":"approved"}'; done
check 'setup: both teams approved' "$(status_is 200)"
request "$admin" POST /admin/tournaments "$(cup "$name_a" "$g" d 2031-01-01 8 published)"
id_a=$(id_of)
request "$admin" POST /admin/tournaments "$(cup "$name_p" "$g" d 2020-01-01 8 published)"
id_p=$(id_of)
request "$admin" POST /admin/tournaments "$(cup "$name_d" "$g" d 2031-02-02 8 draft)"
id_d=$(id_of)
if [ -z "$id_a" ] || [ -z "$id_p" ] || [ -z "$id_d" ]; then echo 'FAIL - tournament setup failed, stopping'; exit 1; fi

# ---- 2. before any registration
request "$captain" GET /user/tournaments
check 'a logged-in user gets 200' "$(status_is 200)"
check 'the answer has a "registrations" array' "$(has '"registrations":[')"
check 'nothing is registered yet: the array is empty' "$(has '"registrations":[]')"

# ---- 3. after the captain registers team 1 for cup A
request "$captain" POST /user/tournament/register "{\"tournament_ID\":$id_a,\"team_ID\":$t1}"
check 'setup: team 1 registered for cup A' "$(status_is 201)"
request "$captain" GET /user/tournaments
check 'the registered tournament is listed' "$(has "\"tournament_name\":\"$name_a\"")"
check 'with its id as a number' "$(has "\"tournament_id\":$id_a,")"
check 'with the team id as a number' "$(has "\"team_id\":$t1,")"
check 'with the team name' "$(has "\"team_name\":\"Test Team 1 $suffix\"")"
check 'with the game name' "$(has '"game_name":')"
check 'with the start date' "$(has '"start_date":"2031-01-01"')"
check 'it does not list tournaments the team is not in' "$(lacks "$name_p")"
check 'it does not list the draft' "$(lacks "$name_d")"
check 'it does not leak a password or user fields' "$([ "$(has 'password')" = 0 ] && [ "$(has 'username')" = 0 ] && echo 1 || echo 0)"

# ---- 4. other people do not see it
request "$outsider" GET /user/tournaments
check 'the outsider gets 200' "$(status_is 200)"
check 'the outsider does not see the captain team registration' "$(lacks "$name_a")"

# ---- 5. a second registration of another team shows only for its own members
request "$outsider" POST /user/tournament/register "{\"tournament_ID\":$id_a,\"team_ID\":$t2}"
check 'setup: team 2 registered for cup A' "$(status_is 201)"
request "$outsider" GET /user/tournaments
check 'the outsider now sees cup A with its own team' "$(has "\"team_name\":\"Test Team 2 $suffix\"")"
check 'but not the captain team' "$(lacks "Test Team 1 $suffix")"

# ---- 6. past tournaments (public)
request '' GET '/tournaments?past=1'
check 'past=1 answers 200 without a login' "$(status_is 200)"
check 'it contains the tournament that already started' "$(has "\"name\":\"$name_p\"")"
check 'it does not contain the future cup' "$(lacks "$name_a")"
check 'it does not contain the draft' "$(lacks "$name_d")"
request '' GET /tournaments
check 'the normal list still has the future cup' "$(has "\"name\":\"$name_a\"")"
check 'and still not the past one' "$(lacks "$name_p")"
request '' GET '/tournaments?past=0'
check 'past=0 answers 400' "$(status_is 400)"
request '' GET '/tournaments?past=abc'
check 'past=abc answers 400' "$(status_is 400)"

# ---- cleanup
for i in "$id_a" "$id_p" "$id_d"; do
    request "$admin" POST "/admin/tournament/delete?id=$i"
    check "cleanup: cup $i deleted" "$(status_is 200)"
done

echo
if [ "$failures" -eq 0 ]; then echo 'ALL CHECKS PASSED'; exit 0; fi
echo "$failures CHECK(S) FAILED"; exit 1
