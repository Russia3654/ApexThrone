#!/usr/bin/env bash
# Checks for the admin tournaments API:
#   GET /api/admin/tournaments, POST /api/admin/tournaments, GET /api/admin/tournament?id=,
#   POST /api/admin/tournament/update?id=, POST /api/admin/tournament/delete?id=
# Run from the project root:
#   ADMIN_PASSWORD='your-dev-password' bash backend/tests/tournaments.sh [base-url]
# Needs the PHP server running, the seed admin, migration 005 and the games in seed.sql.
# The script deletes the tournament it creates. If it stops half way, remove the leftovers with:
#   DELETE FROM tournaments WHERE name LIKE 'Test Cup %';
# (The 409 rules that need registered teams are checked later, in the registration script.)

BASE="${1:-http://localhost:8000}"
PASS_OK="${ADMIN_PASSWORD:?set ADMIN_PASSWORD to the seed admin password}"
failures=0
body=$(mktemp)
jar=$(mktemp)    # the admin's "browser"
trap 'rm -f "$body" "$jar"' EXIT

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
# cup <name> <game_ID as raw JSON> <description> <date> <max_teams as raw JSON> <status> : a tournament body
cup() { echo "{\"name\":\"$1\",\"game_ID\":$2,\"description\":\"$3\",\"start_date\":\"$4\",\"max_teams\":$5,\"status\":\"$6\"}"; }
create() { request "$jar" POST /admin/tournaments "$1"; }

suffix="$(date +%s)$((RANDOM % 1000))"
cup_name="Test Cup $suffix"

# ---- 1. every endpoint needs the admin login
request '' GET /admin/tournaments
check 'list without a login answers 401' "$(status_is 401)"
request '' POST /admin/tournaments "$(cup "$cup_name" 1 d 2030-01-01 8 draft)"
check 'create without a login answers 401' "$(status_is 401)"
request '' GET '/admin/tournament?id=1'
check 'get without a login answers 401' "$(status_is 401)"
request '' POST '/admin/tournament/update?id=1' "$(cup "$cup_name" 1 d 2030-01-01 8 draft)"
check 'update without a login answers 401' "$(status_is 401)"
request '' POST '/admin/tournament/delete?id=1'
check 'delete without a login answers 401' "$(status_is 401)"

# ---- setup: admin login and a game
request "$jar" POST /admin/login "{\"username\":\"admin\",\"password\":\"$PASS_OK\"}"
check 'setup: admin logged in' "$(status_is 200)"
request '' GET /games
game_id=$(grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2)
check 'setup: a game exists' "$([ -n "$game_id" ] && echo 1 || echo 0)"
g="${game_id:-1}"

# ---- 2. bad input on create
create 'not json';                                      check 'a body that is not JSON answers 400' "$(status_is 400)"
create '{}';                                            check 'missing fields answer 400' "$(status_is 400)"
create "$(cup ab "$g" d 2030-01-01 8 draft)";           check 'a name of 2 characters answers 400' "$(status_is 400)"
create "$(cup " $cup_name" "$g" d 2030-01-01 8 draft)"; check 'a name starting with a space answers 400' "$(status_is 400)"
create "$(cup "$(printf 'a%.0s' $(seq 1 101))" "$g" d 2030-01-01 8 draft)"
check 'a name of 101 characters answers 400' "$(status_is 400)"
create "$(cup "$cup_name" "\"$g\"" d 2030-01-01 8 draft)"; check 'game_ID as text answers 400' "$(status_is 400)"
create "$(cup "$cup_name" 0 d 2030-01-01 8 draft)";     check 'game_ID 0 answers 400' "$(status_is 400)"
create "{\"name\":\"$cup_name\",\"game_ID\":$g,\"description\":5,\"start_date\":\"2030-01-01\",\"max_teams\":8,\"status\":\"draft\"}"
check 'a description that is not text answers 400' "$(status_is 400)"
create "$(cup "$cup_name" "$g" "$(printf 'a%.0s' $(seq 1 2001))" 2030-01-01 8 draft)"
check 'a description of 2001 characters answers 400' "$(status_is 400)"
create "$(cup "$cup_name" "$g" d hello 8 draft)";       check 'a date that is not a date answers 400' "$(status_is 400)"
create "$(cup "$cup_name" "$g" d 2030-02-31 8 draft)";  check 'a date that does not exist (31 February) answers 400' "$(status_is 400)"
create "$(cup "$cup_name" "$g" d 2030-1-1 8 draft)";    check 'a date without leading zeros answers 400' "$(status_is 400)"
create "$(cup "$cup_name" "$g" d 2030-01-01 1 draft)";  check 'max_teams 1 answers 400' "$(status_is 400)"
create "$(cup "$cup_name" "$g" d 2030-01-01 65 draft)"; check 'max_teams 65 answers 400' "$(status_is 400)"
create "$(cup "$cup_name" "$g" d 2030-01-01 '"8"' draft)"; check 'max_teams as text answers 400' "$(status_is 400)"
create "$(cup "$cup_name" "$g" d 2030-01-01 8 nope)";   check 'an unknown status answers 400' "$(status_is 400)"
create "$(cup "$cup_name" 999999999 d 2030-01-01 8 draft)"
check 'a game that does not exist answers 404' "$(status_is 404)"
check 'and says "Game not found"' "$(has 'Game not found')"
request "$jar" POST /admin/tournaments "$(cup "$cup_name" "$g" d 2030-01-01 8 draft)" 'http://evil.example'
check 'a cross-site create answers 403' "$(status_is 403)"
request "$jar" GET /admin/tournaments
check 'none of the refused requests created a tournament' "$([ "$(grep -c "$cup_name" "$body")" = 0 ] && echo 1 || echo 0)"

# ---- 3. create
create "$(cup "$cup_name" "$g" 'First test cup' 2030-01-01 8 draft)"
check 'create answers 201' "$(status_is 201)"
check 'it returns the name' "$(has "\"name\":\"$cup_name\"")"
check 'it returns the status as sent' "$(has '"status":"draft"')"
check 'it returns max_teams as a number' "$(has '"max_teams":8')"
check 'it returns the date as sent' "$(has '"start_date":"2030-01-01"')"
check 'it returns a numeric id' "$(grep -Eq '"id":[0-9]+' "$body" && echo 1 || echo 0)"
cup_id=$(grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2)
if [ -z "$cup_id" ]; then echo 'FAIL - setup failed, stopping'; exit 1; fi

# ---- 4. list
request "$jar" GET /admin/tournaments
check 'list answers 200' "$(status_is 200)"
check 'it returns a "tournaments" array' "$(has '"tournaments":[')"
check 'it contains the new tournament' "$(has "\"name\":\"$cup_name\"")"
check 'it shows the game name' "$(has '"game_name":')"
check 'registered_count is a number and starts at 0' "$(has '"registered_count":0')"
check 'max_teams is a number, not text' "$(has '"max_teams":8')"

# ---- 5. get one
request "$jar" GET "/admin/tournament?id=$cup_id"
check 'get answers 200' "$(status_is 200)"
check 'it returns the description' "$(has '"description":"First test cup"')"
request "$jar" GET '/admin/tournament?id=999999999'
check 'get of an unknown id answers 404' "$(status_is 404)"
request "$jar" GET '/admin/tournament?id=abc'
check 'get with id "abc" answers 400' "$(status_is 400)"
request "$jar" GET '/admin/tournament'
check 'get with no id answers 400' "$(status_is 400)"

# ---- 6. update
request "$jar" POST "/admin/tournament/update?id=$cup_id" "$(cup "$cup_name renamed" "$g" 'Changed' 2030-06-15 16 published)"
check 'update answers 200' "$(status_is 200)"
check 'it returns the new name' "$(has "\"name\":\"$cup_name renamed\"")"
check 'it returns the new status' "$(has '"status":"published"')"
request "$jar" GET "/admin/tournament?id=$cup_id"
check 'the change is really stored' "$([ "$(has '"max_teams":16')" = 1 ] && [ "$(has '"start_date":"2030-06-15"')" = 1 ] && echo 1 || echo 0)"
request "$jar" POST "/admin/tournament/update?id=$cup_id" "$(cup ab "$g" d 2030-01-01 8 draft)"
check 'update with bad data answers 400' "$(status_is 400)"
request "$jar" POST "/admin/tournament/update?id=$cup_id" "$(cup "$cup_name" 999999999 d 2030-01-01 8 draft)"
check 'update with a game that does not exist answers 404' "$(status_is 404)"
request "$jar" POST '/admin/tournament/update?id=999999999' "$(cup "$cup_name" "$g" d 2030-01-01 8 draft)"
check 'update of an unknown id answers 404' "$(status_is 404)"
request "$jar" POST '/admin/tournament/update?id=abc' "$(cup "$cup_name" "$g" d 2030-01-01 8 draft)"
check 'update with id "abc" answers 400' "$(status_is 400)"
request "$jar" POST "/admin/tournament/update?id=$cup_id" "$(cup "$cup_name" "$g" d 2030-01-01 8 draft)" 'http://evil.example'
check 'a cross-site update answers 403' "$(status_is 403)"

# ---- 7. delete (this also cleans up what the script created)
request "$jar" GET "/admin/tournament/delete?id=$cup_id"
check 'a GET on the delete route is refused (not 200)' "$([ "$code" != 200 ] && echo 1 || echo 0)"
request "$jar" GET "/admin/tournament?id=$cup_id"
check 'and removed nothing' "$(status_is 200)"
request "$jar" POST '/admin/tournament/delete?id=abc'
check 'delete with id "abc" answers 400' "$(status_is 400)"
request "$jar" POST '/admin/tournament/delete?id=999999999'
check 'delete of an unknown id answers 404' "$(status_is 404)"
request "$jar" POST "/admin/tournament/delete?id=$cup_id" '' 'http://evil.example'
check 'a cross-site delete answers 403' "$(status_is 403)"
request "$jar" POST "/admin/tournament/delete?id=$cup_id"
check 'delete answers 200' "$(status_is 200)"
check 'and says ok' "$(has '"ok":true')"
request "$jar" GET "/admin/tournament?id=$cup_id"
check 'the deleted tournament is gone (404)' "$(status_is 404)"

echo
if [ "$failures" -eq 0 ]; then echo 'ALL CHECKS PASSED'; exit 0; fi
echo "$failures CHECK(S) FAILED"; exit 1
