#!/bin/bash
# Tests for the scripts in deploy/ (make test runs them): run-together.sh,
# and the log and PATH helpers of launchd/run.sh. They need no database.
set -euo pipefail
cd "$(dirname "$0")"

tmp=$(mktemp -d)
trap 'rm -rf -- "${tmp:?}"' EXIT
failures=0
fail() {
	echo "FAIL: $*" >&2
	failures=$((failures + 1))
}
pass() { echo "ok: $*"; }

# run-together: when one command ends, the other is stopped and it fails,
# naming the command that ended. It runs in its own process group (set -m),
# as under launchd, so its kill 0 stays inside it.
set -m
RUN_TOGETHER_POLL=0.2 ./run-together.sh 'sleep 0.5' "echo \$\$ > '$tmp/long.pid'; exec sleep 30" 2>"$tmp/err" &
job=$!
set +m
status=0
wait "$job" || status=$?
sleep 0.2
if [ "$status" -eq 0 ]; then
	fail "run-together exited 0 after a command ended"
elif kill -0 "$(cat "$tmp/long.pid")" 2>/dev/null; then
	fail "run-together left the other command running"
	kill "$(cat "$tmp/long.pid")"
elif ! grep -q '^stopped: sleep 0.5; stopping the other$' "$tmp/err"; then
	fail "run-together did not say which command ended: $(cat "$tmp/err")"
else
	pass "run-together stops the other command and fails when one ends"
fi

status=0
./run-together.sh 'true' 2>/dev/null || status=$?
if [ "$status" -eq 2 ]; then pass "run-together needs two commands"; else fail "run-together with one command exited $status"; fi

# write_log runs in its own bash with the options run.sh's main sets (errexit
# would be off in a subshell whose status is tested here).
run_log() {
	bash -c 'set -euo pipefail; source launchd/run.sh; '"$1"
}

# write_log rotates the log once it passes the limit, keeping one older file.
status=0
READVAULT_LOG="$tmp/app.log" READVAULT_LOG_MAX_BYTES=2000 \
	run_log "seq 1 1000 | sed 's/^/line /' | write_log" || status=$?
size=$(stat -f %z "$tmp/app.log" 2>/dev/null || echo 0)
if [ "$status" -ne 0 ]; then
	fail "write_log exited $status"
elif [ ! -f "$tmp/app.log.1" ]; then
	fail "write_log did not rotate the log"
elif [ "$(tail -n 1 "$tmp/app.log")" != "line 1000" ]; then
	fail "write_log lost the last line: $(tail -n 1 "$tmp/app.log")"
elif [ "$size" -gt $((2000 + 200 * 10)) ]; then
	fail "the log grew to $size bytes, past the limit and one check"
else
	pass "write_log rotates the log and keeps the last lines"
fi

# write_log keeps reading when it cannot write, so the app's output never
# breaks: here the log's folder does not exist.
status=0
READVAULT_LOG="$tmp/missing/app.log" run_log 'seq 1 500 | write_log' 2>/dev/null || status=$?
if [ "$status" -eq 0 ]; then pass "write_log reads all its input when the log cannot be written"; else fail "write_log ended with $status when it could not write"; fi

# login_path reads the login shell's PATH after a marker, leaving out what the
# profile prints.
cat >"$tmp/fake-shell" <<'EOF'
#!/bin/bash
echo "hello from the profile"
PATH=/fake/bin:/usr/bin
eval "$2"
EOF
chmod +x "$tmp/fake-shell"
got=$(SHELL="$tmp/fake-shell" bash -c 'source launchd/run.sh; login_path')
if [ "$got" = "/fake/bin:/usr/bin" ]; then pass "login_path ignores what the profile prints"; else fail "login_path gave '$got'"; fi

if [ "$failures" -ne 0 ]; then
	echo "$failures failed" >&2
	exit 1
fi
echo "all deploy tests passed"
