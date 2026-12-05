#!/usr/bin/env bash
# Checks for POST /api/user/tournament/register and the update rules that need registered teams:
#   POST /api/admin/tournament/update?id= (409 rules)
# Run from the project root:
#   ADMIN_PASSWORD='your-dev-password' bash backend/tests/tournament_register.sh [base-url]
# Needs the PHP server running, the seed admin, migrations 004 and 005 and at least 2 games.
# It registers 2 test users (register allows 5 per 15 minutes), creates 5 teams and 4 tournaments.
# The tournaments are deleted at the end. Clean up the rest before running again, teams first:
#   DELETE FROM tournaments WHERE name LIKE 'Test Cup %';
#   DELETE FROM teams WHERE name LIKE 'Test Team %';
#   DELETE FROM users WHERE username REGEXP '^test_[a-z][0-9]+$';
#   DELETE FROM login_attempts WHERE identifier = 'register:' OR identifier = 'admin' OR identifier LIKE 'user:%';

BASE="${1:-http://localhost:8000}"
PASS_OK="${ADMIN_PASSWORD:?set ADMIN_PASSWORD to the seed admin password}"
failures=0
body=$(mktemp)
admin=$(mktemp)      # the admin's "browser"
captain=$(mktemp)    # owns teams 1 to 4
outsider=$(mktemp)   # owns team 5
trap 'rm -f "$body" "$admin" "$captain" "$outsider"' EXIT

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
id_of() { grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2; }
creds() { echo "{\"username\":\"$1\",\"password\":\"test-password-123\"}"; }
# cup <name> <game_ID> <description> <date> <max_teams> <status> : a tournament body
cup() { echo "{\"name\":\"$1\",\"game_ID\":$2,\"description\":\"$3\",\"start_date\":\"$4\",\"max_teams\":$5,\"status\":\"$6\"}"; }
# reg <jar> <tournament_ID as raw JSON> <team_ID as raw JSON> : a team captain registers
reg() { request "$1" POST /user/tournament/register "{\"tournament_ID\":$2,\"team_ID\":$3}"; }
# mkteam <jar> <name> <game_ID> : creates a team, sets $new_id
mkteam() { request "$1" POST /user/teams "{\"name\":\"$2\",\"game_ID\":$3}"; new_id=$(id_of); }
approve() { request "$admin" POST "/admin/team/status?id=$1" '{"status":"approved"}'; }

suffix="$(date +%s)$((RANDOM % 1000))"
cap_name="test_c$suffix"
out_name="test_o$suffix"

# ---- 1. no login
reg '' 1 1
check 'registering without a login answers 401' "$(status_is 401)"

# ---- setup: admin, 2 users, 2 games, 5 teams, 4 tournaments
request "$admin" POST /admin/login "{\"username\":\"admin\",\"password\":\"$PASS_OK\"}"
check 'setup: admin logged in' "$(status_is 200)"
request '' GET /games
g1=$(grep -Eo '"id":[0-9]+' "$body" | sed -n 1p | cut -d: -f2)
g2=$(grep -Eo '"id":[0-9]+' "$body" | sed -n 2p | cut -d: -f2)
check 'setup: two games exist' "$([ -n "$g1" ] && [ -n "$g2" ] && echo 1 || echo 0)"
request '' POST /user/register "$(creds "$cap_name")"
if [ "$code" = 429 ]; then echo 'FAIL - register limit still active: run the clean-up lines in the header'; exit 1; fi
check 'setup: the captain registered' "$(status_is 201)"
request '' POST /user/register "$(creds "$out_name")"
check 'setup: the outsider registered' "$(status_is 201)"
request "$captain" POST /user/login "$(creds "$cap_name")"
check 'setup: the captain logged in' "$(status_is 200)"
request "$outsider" POST /user/login "$(creds "$out_name")"
check 'setup: the outsider logged in' "$(status_is 200)"

mkteam "$captain" "Test Team 1 $suffix" "$g1"; t1=$new_id     # approved, game 1
mkteam "$captain" "Test Team 2 $suffix" "$g1"; t2=$new_id     # approved, game 1
mkteam "$captain" "Test Team 3 $suffix" "$g1"; t3=$new_id     # stays pending
mkteam "$captain" "Test Team 4 $suffix" "$g2"; t4=$new_id     # approved, game 2
mkteam "$outsider" "Test Team 5 $suffix" "$g1"; t5=$new_id    # approved, game 1, other owner
if [ -z "$t1" ] || [ -z "$t2" ] || [ -z "$t3" ] || [ -z "$t4" ] || [ -z "$t5" ]; then echo 'FAIL - team setup failed, stopping'; exit 1; fi
for t in "$t1" "$t2" "$t4" "$t5"; do approve "$t"; done
check 'setup: the last team was approved' "$(status_is 200)"

request "$admin" POST /admin/tournaments "$(cup "Test Cup Small $suffix" "$g1" d 2031-01-01 2 published)"
small=$(id_of)
request "$admin" POST /admin/tournaments "$(cup "Test Cup Big $suffix" "$g1" d 2031-02-02 3 published)"
big=$(id_of)
request "$admin" POST /admin/tournaments "$(cup "Test Cup Draft $suffix" "$g1" d 2031-03-03 8 draft)"
draft=$(id_of)
request "$admin" POST /admin/tournaments "$(cup "Test Cup Past $suffix" "$g1" d 2020-01-01 8 published)"
past=$(id_of)
if [ -z "$small" ] || [ -z "$big" ] || [ -z "$draft" ] || [ -z "$past" ]; then echo 'FAIL - tournament setup failed, stopping'; exit 1; fi

# ---- 2. bad input
reg "$captain" 'not-json-but-raw' "$t1"
check 'a body that is not valid JSON answers 400' "$(status_is 400)"
request "$captain" POST /user/tournament/register '{}'
check 'missing fields answer 400' "$(status_is 400)"
reg "$captain" "\"$small\"" "$t1"
check 'tournament_ID as text answers 400' "$(status_is 400)"
reg "$captain" "$small" "\"$t1\""
check 'team_ID as text answers 400' "$(status_is 400)"
reg "$captain" 0 "$t1"
check 'tournament_ID 0 answers 400' "$(status_is 400)"
reg "$captain" "$small" 0
check 'team_ID 0 answers 400' "$(status_is 400)"

# ---- 3. what is refused
reg "$captain" 999999999 "$t1"
check 'an unknown tournament answers 404' "$(status_is 404)"
check 'and says "Tournament not found"' "$(has 'Tournament not found')"
reg "$captain" "$draft" "$t1"
check 'a draft tournament answers 404' "$(status_is 404)"
reg "$captain" "$past" "$t1"
check 'a tournament that already started answers 409' "$(status_is 409)"
check 'and says "Registration closed"' "$(has 'Registration closed')"
reg "$captain" "$small" 999999999
check 'an unknown team answers 404' "$(status_is 404)"
check 'and says "Team not found"' "$(has 'Team not found')"
reg "$captain" "$small" "$t5"
check 'a user who is not the captain of the team answers 403' "$(status_is 403)"
check 'and says "Not the captain"' "$(has 'Not the captain')"
reg "$outsider" "$small" "$t1"
check 'the other user cannot register team 1 either (403)' "$(status_is 403)"
reg "$captain" "$small" "$t3"
check 'a pending team answers 409' "$(status_is 409)"
check 'and says "Team is not approved"' "$(has 'Team is not approved')"
reg "$captain" "$small" "$t4"
check 'a team of another game answers 409' "$(status_is 409)"
check 'and says "Wrong game"' "$(has 'Wrong game')"
request "$captain" POST /user/tournament/register "{\"tournament_ID\":$small,\"team_ID\":$t1}" 'http://evil.example'
check 'a cross-site register answers 403' "$(status_is 403)"
request '' GET "/tournament?id=$small"
check 'none of the refused requests registered a team' "$(has '"registered_count":0')"

# ---- 4. a good registration, duplicates and the limit (cup Small holds 2)
reg "$captain" "$small" "$t1"
check 'the captain registers team 1: 201' "$(status_is 201)"
check 'and the answer says ok' "$(has '"ok":true')"
reg "$captain" "$small" "$t1"
check 'registering team 1 twice answers 409' "$(status_is 409)"
check 'and says "Already registered"' "$(has 'Already registered')"
reg "$captain" "$small" "$t2"
check 'team 2 registers for the same tournament: 201' "$(status_is 201)"
reg "$outsider" "$small" "$t5"
check 'a third team in a tournament of 2 places answers 409' "$(status_is 409)"
check 'and says "Tournament is full"' "$(has 'Tournament is full')"
request '' GET "/tournament?id=$small"
check 'the public count is 2' "$(has '"registered_count":2')"
# the public page lists the registered teams (only id and name)
check 'the public page has a "teams" list' "$(has '"teams":[')"
check 'it lists team 1' "$(has "\"name\":\"Test Team 1 $suffix\"")"
check 'it lists team 2' "$(has "\"name\":\"Test Team 2 $suffix\"")"
check 'it does not list the team that was refused (team 5)' "$([ "$(has "Test Team 5 $suffix")" = 0 ] && echo 1 || echo 0)"
pos_1=$(grep -bo "Test Team 1 $suffix" "$body" | head -1 | cut -d: -f1)
pos_2=$(grep -bo "Test Team 2 $suffix" "$body" | head -1 | cut -d: -f1)
check 'teams come in order of registration (1 before 2)' "$([ -n "$pos_1" ] && [ -n "$pos_2" ] && [ "$pos_1" -lt "$pos_2" ] && echo 1 || echo 0)"
check 'a team id is a number, not text' "$(grep -Eq "\"teams\":\[\{\"id\":$t1," "$body" && echo 1 || echo 0)"
teams_part=$(grep -Eo '"teams":\[.*\]' "$body")
leaks=0
for key in owner status members role user_ID game_ID created_at; do
    if echo "$teams_part" | grep -qF "\"$key\":"; then leaks=1; fi
done
check 'a listed team exposes only id and name' "$([ -n "$teams_part" ] && [ "$leaks" = 0 ] && echo 1 || echo 0)"
# a rejected team disappears from the list (then it is approved again for the next checks)
request "$admin" POST "/admin/team/status?id=$t2" '{"status":"rejected"}'
check 'the admin rejects team 2 after it registered' "$(status_is 200)"
request '' GET "/tournament?id=$small"
check 'a rejected team leaves the public list' "$([ "$(has "Test Team 2 $suffix")" = 0 ] && echo 1 || echo 0)"
check 'and the public count drops to 1' "$(has '"registered_count":1')"
request '' GET /tournaments
check 'the list shows the same dropped count for the cup' "$(grep -Eo "\"name\":\"Test Cup Small $suffix\"[^}]*" "$body" | grep -qF '"registered_count":1' && echo 1 || echo 0)"
approve "$t2"
check 'team 2 is approved again' "$(status_is 200)"
request '' GET "/tournament?id=$small"
check 'and the public count is back to 2' "$(has '"registered_count":2')"
reg "$captain" "$big" "$t1"
check 'a team can enter a second tournament: 201' "$(status_is 201)"

# ---- 5. update rules (cup Big has 3 places)
reg "$captain" "$big" "$t2"
check 'team 2 registers for cup Big' "$(status_is 201)"
reg "$outsider" "$big" "$t5"
check 'the outsider registers team 5 for cup Big' "$(status_is 201)"
request '' GET "/tournament?id=$big"
check 'cup Big now holds 3 registrations' "$(has '"registered_count":3')"
request "$admin" POST "/admin/tournament/update?id=$big" "$(cup "Test Cup Big $suffix" "$g1" d 2031-02-02 2 published)"
check 'lowering max_teams below the registered count answers 409' "$(status_is 409)"
check 'and says "Fewer places than registered teams"' "$(has 'Fewer places than registered teams')"
request "$admin" POST "/admin/tournament/update?id=$big" "$(cup "Test Cup Big $suffix" "$g2" d 2031-02-02 3 published)"
check 'changing the game while teams are registered answers 409' "$(status_is 409)"
check 'and says "Game cannot change while teams are registered"' "$(has 'Game cannot change while teams are registered')"
request "$admin" POST "/admin/tournament/update?id=$big" "$(cup "Test Cup Big $suffix" "$g1" 'New text' 2031-02-02 3 published)"
check 'a harmless update still works with registrations (200)' "$(status_is 200)"
request "$admin" GET /admin/tournaments
check 'the admin list shows the registered count 3' "$(has '"registered_count":3')"

# ---- cleanup (deleting a tournament deletes its registrations)
for i in "$small" "$big" "$draft" "$past"; do
    request "$admin" POST "/admin/tournament/delete?id=$i"
    check "cleanup: cup $i deleted" "$(status_is 200)"
done

echo
echo 'Teams and users stay behind: see the clean-up lines in the header.'
if [ "$failures" -eq 0 ]; then echo 'ALL CHECKS PASSED'; exit 0; fi
echo "$failures CHECK(S) FAILED"; exit 1
