#!/usr/bin/env bash
# Checks for the public tournaments API (no login):
#   GET /api/tournaments, GET /api/tournament?id=
# Run from the project root:
#   ADMIN_PASSWORD='your-dev-password' bash backend/tests/public_tournaments.sh [base-url]
# The admin login is only used to create and delete test tournaments.
# If the script stops half way, remove the leftovers with:
#   DELETE FROM tournaments WHERE name LIKE 'Test Cup %';

BASE="${1:-http://localhost:8000}"
PASS_OK="${ADMIN_PASSWORD:?set ADMIN_PASSWORD to the seed admin password}"
failures=0
body=$(mktemp)
jar=$(mktemp)    # the admin's "browser"
trap 'rm -f "$body" "$jar"' EXIT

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
# cup <name> <game_ID> <description> <date> <max_teams> <status> : a tournament body
cup() { echo "{\"name\":\"$1\",\"game_ID\":$2,\"description\":\"$3\",\"start_date\":\"$4\",\"max_teams\":$5,\"status\":\"$6\"}"; }
# id_of : the first "id" number in the last answer
id_of() { grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2; }

suffix="$(date +%s)$((RANDOM % 1000))"
name_a="Test Cup A $suffix"      # published, later date
name_b="Test Cup B $suffix"      # published, earlier date
name_d="Test Cup D $suffix"      # draft
name_p="Test Cup P $suffix"      # published, already started

# ---- setup: admin login, a game, three tournaments
request "$jar" POST /admin/login "{\"username\":\"admin\",\"password\":\"$PASS_OK\"}"
check 'setup: admin logged in' "$(status_is 200)"
request '' GET /games
g=$(grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2)
check 'setup: a game exists' "$([ -n "$g" ] && echo 1 || echo 0)"

request "$jar" POST /admin/tournaments "$(cup "$name_a" "$g" 'Public description' 2031-05-05 8 published)"
check 'setup: published cup A created' "$(status_is 201)"
id_a=$(id_of)
request "$jar" POST /admin/tournaments "$(cup "$name_b" "$g" 'Earlier cup' 2030-05-05 8 published)"
check 'setup: published cup B created' "$(status_is 201)"
id_b=$(id_of)
request "$jar" POST /admin/tournaments "$(cup "$name_d" "$g" 'Secret draft' 2030-07-07 8 draft)"
check 'setup: draft cup D created' "$(status_is 201)"
id_d=$(id_of)
request "$jar" POST /admin/tournaments "$(cup "$name_p" "$g" 'Already played' 2020-01-01 8 published)"
check 'setup: published cup P with a past date created' "$(status_is 201)"
id_p=$(id_of)
if [ -z "$id_a" ] || [ -z "$id_b" ] || [ -z "$id_d" ] || [ -z "$id_p" ]; then echo 'FAIL - setup failed, stopping'; exit 1; fi

# ---- 1. the list (no cookie: a visitor)
request '' GET /tournaments
check 'list answers 200 without a login' "$(status_is 200)"
check 'it returns a "tournaments" array' "$(has '"tournaments":[')"
check 'it contains published cup A' "$(has "\"name\":\"$name_a\"")"
check 'it contains published cup B' "$(has "\"name\":\"$name_b\"")"
check 'it does NOT contain the draft' "$([ "$(has "\"name\":\"$name_d\"")" = 0 ] && echo 1 || echo 0)"
check 'it does NOT contain a published tournament that already started' "$([ "$(has "\"name\":\"$name_p\"")" = 0 ] && echo 1 || echo 0)"
check 'it shows the game name' "$(has '"game_name":')"
check 'registered_count is a number and starts at 0' "$(has '"registered_count":0')"
check 'max_teams is a number, not text' "$(has '"max_teams":8')"
check 'it does not expose status' "$([ "$(has '"status"')" = 0 ] && echo 1 || echo 0)"
check 'it does not expose the description' "$([ "$(has '"description"')" = 0 ] && echo 1 || echo 0)"
pos_a=$(grep -bo "$name_a" "$body" | head -1 | cut -d: -f1)
pos_b=$(grep -bo "$name_b" "$body" | head -1 | cut -d: -f1)
check 'the earlier date comes first (B before A)' "$([ -n "$pos_a" ] && [ -n "$pos_b" ] && [ "$pos_b" -lt "$pos_a" ] && echo 1 || echo 0)"

# ---- 2. one tournament
request '' GET "/tournament?id=$id_a"
check 'a published tournament answers 200' "$(status_is 200)"
check 'it returns the name' "$(has "\"name\":\"$name_a\"")"
check 'it returns the description' "$(has '"description":"Public description"')"
check 'it returns the game name' "$(has '"game_name":')"
check 'it returns game_ID as a number' "$(grep -Eq "\"game_ID\":$g[,}]" "$body" && echo 1 || echo 0)"
check 'it returns registered_count 0' "$(has '"registered_count":0')"
check 'it does not expose status' "$([ "$(has '"status"')" = 0 ] && echo 1 || echo 0)"
request '' GET "/tournament?id=$id_p"
check 'a tournament that already started keeps its own page (200)' "$(status_is 200)"
request '' GET "/tournament?id=$id_d"
check 'a draft answers 404' "$(status_is 404)"
check 'and says "Tournament not found"' "$(has 'Tournament not found')"
request '' GET '/tournament?id=999999999'
check 'an unknown id answers 404' "$(status_is 404)"
check 'with the same message as the draft' "$(has 'Tournament not found')"
request '' GET '/tournament?id=abc'
check 'id "abc" answers 400' "$(status_is 400)"
request '' GET '/tournament'
check 'no id answers 400' "$(status_is 400)"

# ---- 3. the visibility follows the status
request "$jar" POST "/admin/tournament/update?id=$id_a" "$(cup "$name_a" "$g" 'Public description' 2031-05-05 8 draft)"
check 'setup: cup A is set back to draft' "$(status_is 200)"
request '' GET /tournaments
check 'a cup set back to draft leaves the list' "$([ "$(has "\"name\":\"$name_a\"")" = 0 ] && echo 1 || echo 0)"
request '' GET "/tournament?id=$id_a"
check 'and its single view answers 404' "$(status_is 404)"
request "$jar" POST "/admin/tournament/update?id=$id_d" "$(cup "$name_d" "$g" 'Secret draft' 2030-07-07 8 finished)"
check 'setup: draft D is set to finished' "$(status_is 200)"
request '' GET "/tournament?id=$id_d"
check 'a finished tournament answers 404 too' "$(status_is 404)"

# ---- cleanup
for i in "$id_a" "$id_b" "$id_d" "$id_p"; do
    request "$jar" POST "/admin/tournament/delete?id=$i"
    check "cleanup: cup $i deleted" "$(status_is 200)"
done

echo
if [ "$failures" -eq 0 ]; then echo 'ALL CHECKS PASSED'; exit 0; fi
echo "$failures CHECK(S) FAILED"; exit 1
