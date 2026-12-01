#!/usr/bin/env bash
# Checks for the team user API. Slice 1: POST /api/user/register
# Run from the project root (PHP server running, migration 004 applied):
#   bash backend/tests/users.sh [base-url]
# Register is limited to 5 attempts per 15 minutes per address, so clear them before running again:
#   DELETE FROM login_attempts WHERE identifier = 'register:';
#   DELETE FROM users WHERE username LIKE 'test\_%';

BASE="${1:-http://localhost:8000}"
failures=0
body=$(mktemp)
headers=$(mktemp)
trap 'rm -f "$body" "$headers"' EXIT

check() {
    if [ "$2" = "1" ]; then echo "PASS - $1"; else echo "FAIL - $1"; failures=$((failures + 1)); fi
}

# call <method> <path> <body> [origin] : sets $code, fills $body and $headers
call() {
    sleep "${CALL_DELAY:-0}"
    extra=()
    if [ -n "$4" ]; then extra=(-H "Origin: $4"); fi
    code=$(curl -s -o "$body" -D "$headers" -w '%{http_code}' "${extra[@]}" \
        -X "$1" -H 'Content-Type: application/json' --data "$3" "$BASE/api$2")
}

register() { call POST /user/register "$1"; }
# creds <username> <password> : a register body
creds() { echo "{\"username\":\"$1\",\"password\":\"$2\"}"; }
status_is() { [ "$code" = "$1" ] && echo 1 || echo 0; }
has() { grep -qF -- "$1" "$body" && echo 1 || echo 0; }

name="test_$(date +%s)$((RANDOM % 1000))"
pass='test-password-123'
long_name=$(printf 'a%.0s' $(seq 1 31))
long_pass=$(printf 'a%.0s' $(seq 1 73))

# ---- 1. bad input is refused, and does not use up the limit
register 'not json';                                   check 'a body that is not JSON answers 400' "$(status_is 400)"
register '{}';                                         check 'missing fields answer 400' "$(status_is 400)"
register "{\"username\":123,\"password\":\"$pass\"}";  check 'a number as username answers 400' "$(status_is 400)"
register "{\"username\":[\"x\"],\"password\":\"$pass\"}"; check 'an array as username answers 400' "$(status_is 400)"
register "{\"username\":\"$name\",\"password\":12345678}"; check 'a number as password answers 400' "$(status_is 400)"
register "$(creds ab "$pass")";                        check 'a username of 2 characters answers 400' "$(status_is 400)"
register "$(creds "$long_name" "$pass")";              check 'a username of 31 characters answers 400' "$(status_is 400)"
register "$(creds 'test user' "$pass")";               check 'a space in the username answers 400' "$(status_is 400)"
register "$(creds 'test-user' "$pass")";               check 'a hyphen in the username answers 400' "$(status_is 400)"
register "$(creds "$name\\n" "$pass")";                check 'a newline after the username answers 400' "$(status_is 400)"
register "$(creds "$name" 1234567)";                   check 'a password of 7 characters answers 400' "$(status_is 400)"
register "$(creds "$name" "$long_pass")";              check 'a password of 73 characters answers 400' "$(status_is 400)"

# ---- 2. protections on the route
call POST /user/register "$(creds "$name" "$pass")" 'http://evil.example'
check 'a cross-site POST answers 403' "$(status_is 403)"
call GET /user/register ''
check 'GET on the register route creates nothing (not 201)' "$([ "$code" != 201 ] && echo 1 || echo 0)"

# ---- 3. a good registration (attempt 1 of 5)
register "$(creds "$name" "$pass")"
if [ "$code" = 429 ]; then echo 'FAIL - rate limit still active: run the two DELETE lines in the header, then try again'; exit 1; fi
check 'register answers 201' "$(status_is 201)"
check 'it returns the new username' "$(has "\"username\":\"$name\"")"
check 'it returns a numeric id' "$(grep -Eq '"id":[0-9]+' "$body" && echo 1 || echo 0)"
check 'it never returns the password or its hash' "$([ "$code" = 201 ] && ! grep -Eq 'password|\$2y\$' "$body" && echo 1 || echo 0)"

# ---- 4. the same name again (attempts 2 and 3)
register "$(creds "$name" "$pass")"
check 'a used username answers 409' "$(status_is 409)"
check 'and says "Username already used"' "$(has 'Username already used')"
register "$(creds "${name^^}" "$pass")"
check 'the same name in capitals is also 409' "$(status_is 409)"

# ---- 5. the limit (attempts 4 and 5 succeed, the 6th is refused)
register "$(creds "${name}b" 12345678)"
check 'a password of exactly 8 characters is accepted' "$(status_is 201)"
register "$(creds "${name}c" "${long_pass:1}")"
check 'a password of exactly 72 characters is accepted' "$(status_is 201)"
register "$(creds "${name}d" "$pass")"
check 'the 6th attempt answers 429' "$(status_is 429)"
check 'and says "Too many attempts, try again later"' "$(has 'Too many attempts, try again later')"
check 'and sends a Retry-After header' "$(grep -qi '^Retry-After:' "$headers" && echo 1 || echo 0)"
register '{}'
check 'bad input is still answered with 400 (validation comes first)' "$(status_is 400)"

echo
echo "Clean up: DELETE FROM login_attempts WHERE identifier = 'register:'; DELETE FROM users WHERE username LIKE 'test\\_%';"
if [ "$failures" -eq 0 ]; then echo 'ALL CHECKS PASSED'; exit 0; fi
echo "$failures CHECK(S) FAILED"; exit 1
