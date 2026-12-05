#!/usr/bin/env bash
# Checks for GET /api/games, POST /api/user/teams and GET /api/user/teams
# Run from the project root (PHP server running, migration 004 and the 5 games applied):
#   bash backend/tests/teams.sh [base-url]
# It registers 2 test users (register allows 5 per 15 minutes). Clean up before running again,
# teams first, because a user who owns a team cannot be deleted:
#   DELETE FROM teams WHERE name LIKE 'Test Team %';
#   DELETE FROM users WHERE username LIKE 'test\_%';
#   DELETE FROM login_attempts WHERE identifier = 'register:' OR identifier LIKE 'user:%';

BASE="${1:-http://localhost:8000}"
failures=0
body=$(mktemp)
jar=$(mktemp)     # the first user's "browser"
jar2=$(mktemp)    # the second user's "browser"
trap 'rm -f "$body" "$jar" "$jar2"' EXIT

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
creds() { echo "{\"username\":\"$1\",\"password\":\"test-password-123\"}"; }
# team <name> <game_ID as raw JSON> : a create-team body
team() { echo "{\"name\":\"$1\",\"game_ID\":$2}"; }
create() { request "$jar" POST /user/teams "$1"; }

suffix="$(date +%s)$((RANDOM % 1000))"
owner="test_o$suffix"
other="test_p$suffix"
team_name="Test Team $suffix"

# ---- 1. the games list is public
request '' GET /games
check 'games answers 200 without a login' "$(status_is 200)"
check 'games returns a "games" array' "$(has '"games":[')"
check 'games lists Valorant' "$(has '"name":"Valorant"')"
check 'team_size is a number, not text' "$(has '"team_size":5')"
game_id=$(grep -Eo '\{[^{}]*"name":"Valorant"[^{}]*\}' "$body" | grep -Eo '"id":[0-9]+' | cut -d: -f2)
check 'Valorant has a numeric id' "$([ -n "$game_id" ] && echo 1 || echo 0)"

# ---- 2. teams need a login
request '' GET /user/teams
check 'my teams without a login answers 401' "$(status_is 401)"
request '' POST /user/teams "$(team "$team_name" "${game_id:-1}")"
check 'create without a login answers 401' "$(status_is 401)"

# ---- setup: two users, both logged in
request '' POST /user/register "$(creds "$owner")"
if [ "$code" = 429 ]; then echo 'FAIL - register limit still active: run the clean-up lines in the header'; exit 1; fi
check 'setup: first user registered' "$(status_is 201)"
request '' POST /user/register "$(creds "$other")"
check 'setup: second user registered' "$(status_is 201)"
request "$jar" POST /user/login "$(creds "$owner")"
check 'setup: first user logged in' "$(status_is 200)"
request "$jar2" POST /user/login "$(creds "$other")"
check 'setup: second user logged in' "$(status_is 200)"

# ---- 3. bad input
create 'not json';                                   check 'a body that is not JSON answers 400' "$(status_is 400)"
create '{}';                                         check 'missing fields answer 400' "$(status_is 400)"
create "$(team ab "$game_id")";                      check 'a name of 2 characters answers 400' "$(status_is 400)"
create "$(team "$(printf 'a%.0s' $(seq 1 51))" "$game_id")"; check 'a name of 51 characters answers 400' "$(status_is 400)"
create "$(team '     ' "$game_id")";                 check 'a name of only spaces answers 400' "$(status_is 400)"
create "$(team " $team_name" "$game_id")";           check 'a name starting with a space answers 400' "$(status_is 400)"
create "{\"name\":[\"x\"],\"game_ID\":$game_id}";    check 'an array as name answers 400' "$(status_is 400)"
create "$(team "$team_name" "\"$game_id\"")";        check 'game_ID as text answers 400' "$(status_is 400)"
create "$(team "$team_name" 0)";                     check 'game_ID 0 answers 400' "$(status_is 400)"
create "$(team "$team_name" 999999999)"
check 'a game that does not exist answers 404' "$(status_is 404)"
check 'and says "Game not found"' "$(has 'Game not found')"
request "$jar" POST /user/teams "$(team "$team_name" "$game_id")" 'http://evil.example'
check 'a cross-site create answers 403' "$(status_is 403)"
request "$jar" GET /user/teams
check 'none of the refused requests created a team' "$(has '"teams":[]')"

# ---- 4. create: the server decides status and owner, whatever the client sends
create "{\"name\":\"$team_name\",\"game_ID\":$game_id,\"status\":\"approved\",\"owner_ID\":1}"
check 'create answers 201' "$(status_is 201)"
check 'it returns the team name' "$(has "\"name\":\"$team_name\"")"
check 'the new team is pending, even if the client asked for approved' "$(has '"status":"pending"')"
check 'it returns a numeric id' "$(grep -Eq '"id":[0-9]+' "$body" && echo 1 || echo 0)"
create "$(team "$team_name" "$game_id")"
check 'a used team name answers 409' "$(status_is 409)"
check 'and says "Team name already used"' "$(has 'Team name already used')"

# ---- 5. my teams
request "$jar" GET /user/teams
check 'my teams answers 200' "$(status_is 200)"
check 'the creator sees the team' "$(has "\"name\":\"$team_name\"")"
check 'the creator is its captain' "$(has '"role":"captain"')"
check 'it shows the game name' "$(has '"game_name":"Valorant"')"
check 'it shows the team size as a number' "$(has '"team_size":5')"
check 'it shows the game id as a number (the registration box needs it)' "$(has "\"game_ID\":$game_id")"
check 'it shows exactly one team (the refused duplicate left nothing)' "$([ "$(grep -o '"role":' "$body" | wc -l)" = 1 ] && echo 1 || echo 0)"
check 'no password or hash is sent' "$([ "$code" = 200 ] && ! grep -Eq 'password|\$2y\$' "$body" && echo 1 || echo 0)"
request "$jar2" GET /user/teams
check 'another user does not see it' "$(has '"teams":[]')"

# ---- 6. the members of a team (only for its members)
request "$jar" GET /user/teams
my_team=$(grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2)
check 'setup: the owner knows the id of the team' "$([ -n "$my_team" ] && echo 1 || echo 0)"
request '' GET "/user/team?id=$my_team"
check 'team members without a login answers 401' "$(status_is 401)"
request "$jar" GET "/user/team?id=$my_team"
check 'a member gets the team: 200' "$(status_is 200)"
check 'it returns the team name' "$(has "\"name\":\"$team_name\"")"
check 'it returns a "members" list' "$(has '"members":[')"
check 'the creator is listed with his username' "$(has "\"username\":\"$owner\"")"
check 'and as captain' "$(has '"role":"captain"')"
check 'the member id is a number, not text' "$(grep -Eq '"members":\[\{"id":[0-9]+,' "$body" && echo 1 || echo 0)"
members_part=$(grep -Eo '"members":\[.*\]' "$body")
leaks=0
for key in password password_hash email created_at user_ID team_ID; do
    if echo "$members_part" | grep -qF "\"$key\":"; then leaks=1; fi
done
check 'a member exposes only id, username and role' "$([ -n "$members_part" ] && [ "$leaks" = 0 ] && echo 1 || echo 0)"
check 'no password or hash anywhere in the answer' "$([ "$code" = 200 ] && ! grep -Eq 'password|\$2y\$' "$body" && echo 1 || echo 0)"
request "$jar2" GET "/user/team?id=$my_team"
check 'a user who is not in the team gets 403' "$(status_is 403)"
check 'and no member is leaked' "$([ "$(has "$owner")" = 0 ] && echo 1 || echo 0)"
request "$jar" GET '/user/team?id=999999999'
check 'an unknown team answers 404' "$(status_is 404)"
request "$jar" GET '/user/team?id=abc'
check 'id "abc" answers 400' "$(status_is 400)"
request "$jar" GET '/user/team'
check 'no id answers 400' "$(status_is 400)"

request "$jar" POST /user/logout
request "$jar" GET /user/teams
check 'after logout my teams answers 401' "$(status_is 401)"

echo
echo "Clean up: DELETE FROM teams WHERE name LIKE 'Test Team %'; DELETE FROM users WHERE username LIKE 'test\\_%';"
if [ "$failures" -eq 0 ]; then echo 'ALL CHECKS PASSED'; exit 0; fi
echo "$failures CHECK(S) FAILED"; exit 1
