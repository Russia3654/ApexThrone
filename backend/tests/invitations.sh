#!/usr/bin/env bash
# Checks for POST /api/user/invitations, GET /api/invitations?token= and POST /api/user/invitations/accept
# Run from the project root:
#   ADMIN_PASSWORD='your-dev-password' bash backend/tests/invitations.sh [base-url]
# Needs the PHP server running, the seed admin, migration 004 and the games.
# It registers 3 test users (register allows 5 per 15 minutes). Clean up before running again, teams first
# (deleting a team also deletes its invitations):
#   DELETE FROM teams WHERE name LIKE 'Test Team %';
#   DELETE FROM users WHERE username LIKE 'test\_%';
#   DELETE FROM login_attempts WHERE identifier = 'register:' OR identifier = 'admin' OR identifier LIKE 'user:%';

BASE="${1:-http://localhost:8000}"
PASS_OK="${ADMIN_PASSWORD:?set ADMIN_PASSWORD to the seed admin password}"
failures=0
body=$(mktemp)
admin=$(mktemp)      # the admin's "browser"
captain=$(mktemp)    # the team captain
joiner=$(mktemp)     # a user who accepts a link
outsider=$(mktemp)   # a third user
trap 'rm -f "$body" "$admin" "$captain" "$joiner" "$outsider"' EXIT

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
# invite <jar> <team_ID as raw JSON> <label> : the captain asks for a link
invite() { request "$1" POST /user/invitations "{\"team_ID\":$2,\"label\":\"$3\"}"; }
# accept <jar> <token> : a logged-in user uses a link
accept() { request "$1" POST /user/invitations/accept "{\"token\":\"$2\"}"; }
token_of_body() { grep -Eo '"token":"[0-9a-f]{64}"' "$body" | cut -d'"' -f4; }

suffix="$(date +%s)$((RANDOM % 1000))"
cap_name="test_c$suffix"
join_name="test_j$suffix"
out_name="test_o$suffix"
team_name="Test Team $suffix"
zero_token=$(printf '0%.0s' $(seq 1 64))

# ---- 1. nothing works without a login, and the public preview checks its input
invite '' 1 Friend
check 'create without a login answers 401' "$(status_is 401)"
accept '' "$zero_token"
check 'accept without a login answers 401' "$(status_is 401)"
request '' GET '/invitations?token=abc'
check 'a preview with a malformed token answers 400' "$(status_is 400)"
request '' GET /invitations
check 'a preview without a token answers 400' "$(status_is 400)"
request '' GET "/invitations?token=$zero_token"
check 'a preview of an unknown token answers 404' "$(status_is 404)"
check 'and says "Invitation not found"' "$(has 'Invitation not found')"

# ---- setup: admin, 3 users, one team owned by the captain
request "$admin" POST /admin/login "{\"username\":\"admin\",\"password\":\"$PASS_OK\"}"
check 'setup: admin logged in' "$(status_is 200)"
request '' GET /games
game_id=$(grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2)
request '' POST /user/register "$(creds "$cap_name")"
if [ "$code" = 429 ]; then echo 'FAIL - register limit still active: run the clean-up lines in the header'; exit 1; fi
check 'setup: the captain registered' "$(status_is 201)"
request '' POST /user/register "$(creds "$join_name")"
check 'setup: the joiner registered' "$(status_is 201)"
request '' POST /user/register "$(creds "$out_name")"
check 'setup: the outsider registered' "$(status_is 201)"
request "$captain" POST /user/login "$(creds "$cap_name")"
check 'setup: the captain logged in' "$(status_is 200)"
request "$joiner" POST /user/login "$(creds "$join_name")"
check 'setup: the joiner logged in' "$(status_is 200)"
request "$outsider" POST /user/login "$(creds "$out_name")"
check 'setup: the outsider logged in' "$(status_is 200)"
request "$captain" POST /user/teams "{\"name\":\"$team_name\",\"game_ID\":${game_id:-1}}"
check 'setup: the captain created a team' "$(status_is 201)"
team_id=$(grep -Eo '"id":[0-9]+' "$body" | head -1 | cut -d: -f2)
if [ -z "$team_id" ]; then echo "FAIL - setup failed, stopping (status $code, answer: $(cat "$body"))"; exit 1; fi

# ---- 2. a team that is not approved cannot invite
invite "$captain" "$team_id" Friend
check 'a pending team cannot invite (409)' "$(status_is 409)"
check 'and says "Team not approved"' "$(has 'Team not approved')"
request "$admin" POST "/admin/team/status?id=$team_id" '{"status":"approved"}'
check 'setup: the admin approved the team' "$(status_is 200)"

# ---- 3. bad input and wrong people
request "$captain" POST /user/invitations 'not json'
check 'a body that is not JSON answers 400' "$(status_is 400)"
request "$captain" POST /user/invitations '{}'
check 'missing fields answer 400' "$(status_is 400)"
invite "$captain" "\"$team_id\"" Friend
check 'team_ID as text answers 400' "$(status_is 400)"
invite "$captain" "$team_id" '   '
check 'a label of only spaces answers 400' "$(status_is 400)"
invite "$captain" "$team_id" "$(printf 'a%.0s' $(seq 1 101))"
check 'a label of 101 characters answers 400' "$(status_is 400)"
invite "$captain" 999999999 Friend
check 'a team that does not exist answers 404' "$(status_is 404)"
invite "$joiner" "$team_id" Friend
check 'a user who is not in the team answers 404 (the same, nothing leaks)' "$(status_is 404)"
request "$captain" POST /user/invitations "{\"team_ID\":$team_id,\"label\":\"Friend\"}" 'http://evil.example'
check 'a cross-site create answers 403' "$(status_is 403)"

# ---- 4. the captain creates a link
invite "$captain" "$team_id" "Alex"
check 'create answers 201' "$(status_is 201)"
token=$(token_of_body)
check 'it returns a 64-character hex token' "$([ -n "$token" ] && echo 1 || echo 0)"
check 'it returns the label and an expiry' "$([ "$(has '"label":"Alex"')" = 1 ] && [ "$(has '"expires_at":"')" = 1 ] && echo 1 || echo 0)"
check 'it never returns the hash' "$([ "$(has token_hash)" = 0 ] && echo 1 || echo 0)"

# ---- 5. the public preview
request '' GET "/invitations?token=$token"
check 'the preview answers 200 without a login' "$(status_is 200)"
check 'it shows the team name' "$(has "\"team_name\":\"$team_name\"")"
check 'it shows the game name' "$(has '"game_name":')"
check 'it shows the label' "$(has '"label":"Alex"')"
check 'it does not show the token or hash' "$([ "$(has token)" = 0 ] && echo 1 || echo 0)"

# ---- 6. accepting
accept "$joiner" 'not-a-token'
check 'accepting a malformed token answers 400' "$(status_is 400)"
accept "$joiner" "$zero_token"
check 'accepting an unknown token answers 404' "$(status_is 404)"
accept "$joiner" "$token"
check 'accept answers 200' "$(status_is 200)"
check 'it returns the team' "$(has "\"name\":\"$team_name\"")"
request "$joiner" GET /user/teams
check 'the joiner now sees the team' "$(has "\"name\":\"$team_name\"")"
check 'as a player, not a captain' "$(has '"role":"player"')"
request "$captain" GET "/user/team?id=$team_id"
check 'the members list shows the invitation label of the joiner' "$(has '"label":"Alex"')"
check 'the captain, who joined without an invitation, has a null label' "$(has '"label":null')"
request "$joiner" GET "/user/team?id=$team_id"
check 'a member who is not the captain sees the labels too' "$(has '"label":"Alex"')"
accept "$outsider" "$token"
check 'a used link cannot be used again (404)' "$(status_is 404)"
request '' GET "/invitations?token=$token"
check 'a used link has no preview (404)' "$(status_is 404)"

# ---- 7. a member cannot join twice, and the refused attempt does not burn the link
invite "$captain" "$team_id" "Sam"
token2=$(token_of_body)
accept "$joiner" "$token2"
check 'a member using a link again answers 409' "$(status_is 409)"
check 'and says "Already a member"' "$(has 'Already a member')"
accept "$outsider" "$token2"
check 'the same link still works for someone else' "$(status_is 200)"

# ---- 8. a team that is no longer approved gives no valid links
invite "$captain" "$team_id" "Late"
token3=$(token_of_body)
request "$admin" POST "/admin/team/status?id=$team_id" '{"status":"rejected"}'
request '' GET "/invitations?token=$token3"
check 'a link of a rejected team has no preview (404)' "$(status_is 404)"
invite "$captain" "$team_id" "Again"
check 'a rejected team cannot invite (409)' "$(status_is 409)"

echo
echo "Clean up: DELETE FROM teams WHERE name LIKE 'Test Team %'; DELETE FROM users WHERE username LIKE 'test\\_%';"
if [ "$failures" -eq 0 ]; then echo 'ALL CHECKS PASSED'; exit 0; fi
echo "$failures CHECK(S) FAILED"; exit 1
