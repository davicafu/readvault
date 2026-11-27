#!/bin/bash
# Tests for the scripts in deploy/ (make test runs them): run-together.sh, the
# log and PATH helpers of launchd/run.sh, and launchd/agent.sh with a fake
# launchctl. They need no database and do not touch the real launchd. The
# LaunchAgent scripts are macOS only, so elsewhere these tests are skipped.
set -euo pipefail
cd "$(dirname "$0")"

if [ "$(uname -s)" != Darwin ]; then
	echo "deploy tests skipped: the LaunchAgent scripts run on macOS only"
	exit 0
fi

tmp=$(mktemp -d)
trap 'rm -rf -- "${tmp:?}"' EXIT
failures=0
fail() {
	echo "FAIL: $*" >&2
	failures=$((failures + 1))
}
pass() { echo "ok: $*"; }

# --- run-together.sh ---

# When one command ends, the other is stopped and it fails, naming the command
# that ended. It runs in its own process group (set -m), as under launchd, so
# its kill 0 stays inside it.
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
elif ! grep -qx 'stopped: sleep 0.5' "$tmp/err" || grep -q 'stopped: echo' "$tmp/err"; then
	fail "run-together did not name only the command that ended: $(cat "$tmp/err")"
else
	pass "run-together stops the other command and fails when one ends"
fi

status=0
./run-together.sh 'true' 2>/dev/null || status=$?
if [ "$status" -eq 2 ]; then pass "run-together needs two commands"; else fail "run-together with one command exited $status"; fi

# --- run.sh: log rotation and PATH ---

# Each runs in its own bash with the options run.sh's main sets (errexit would
# be off in a subshell whose status is tested here).
in_run_sh() {
	bash -c 'set -euo pipefail; source launchd/run.sh; '"$1"
}

# Past the limit, the log is copied to LOG.1 and emptied in place: a writer
# that opened it for appending, as the app does, goes on from its start.
log_max_bytes=100
status=0
READVAULT_LOG="$tmp/app.log" READVAULT_LOG_MAX_BYTES=$log_max_bytes in_run_sh '
	exec 3>>"$LOG"
	for i in $(seq 1 20); do echo "old line $i" >&3; done
	rotate_log
	echo "new line" >&3' || status=$?
if [ "$status" -ne 0 ]; then
	fail "rotate_log exited $status"
elif [ "$(tail -n 1 "$tmp/app.log.1")" != "old line 20" ]; then
	fail "rotate_log did not keep the old lines in app.log.1"
elif [ "$(cat "$tmp/app.log")" != "new line" ]; then
	fail "after rotate_log the log holds '$(head -c 80 "$tmp/app.log" | tr '\0' '@')', not only the new line"
else
	pass "rotate_log moves a full log aside and the app keeps writing to it"
fi

status=0
READVAULT_LOG="$tmp/small.log" READVAULT_LOG_MAX_BYTES=$log_max_bytes in_run_sh 'echo short >"$LOG"; rotate_log' || status=$?
if [ "$status" -eq 0 ] && [ ! -e "$tmp/small.log.1" ] && [ "$(cat "$tmp/small.log")" = short ]; then
	pass "rotate_log leaves a log under the limit alone"
else
	fail "rotate_log touched a log under the limit (exit $status)"
fi

status=0
READVAULT_LOG="$tmp/missing/app.log" in_run_sh rotate_log || status=$?
if [ "$status" -eq 0 ]; then pass "rotate_log does nothing when there is no log"; else fail "rotate_log without a log exited $status"; fi

# login_path reads the login shell's PATH after a marker, leaving out what the
# profile prints.
cat >"$tmp/fake-shell" <<'EOF'
#!/bin/bash
echo "hello from the profile"
PATH=/fake/bin:/usr/bin
eval "$2"
EOF
chmod +x "$tmp/fake-shell"
got=$(SHELL="$tmp/fake-shell" in_run_sh login_path)
if [ "$got" = "/fake/bin:/usr/bin" ]; then pass "login_path ignores what the profile prints"; else fail "login_path gave '$got'"; fi

# --- agent.sh, with a fake launchctl and HOME ---

# The fake launchctl logs its calls. `print` answers "loaded" while
# $tmp/loaded-for holds a number above zero, counting it down.
mkdir -p "$tmp/bin" "$tmp/home"
cat >"$tmp/bin/launchctl" <<EOF
#!/bin/bash
echo "\$*" >>"$tmp/calls"
if [ "\$1" = print ]; then
	left=\$(cat "$tmp/loaded-for" 2>/dev/null || echo 0)
	[ "\$left" -gt 0 ] || exit 113
	echo \$((left - 1)) >"$tmp/loaded-for"
fi
exit 0
EOF
chmod +x "$tmp/bin/launchctl"
agent() {
	HOME="$tmp/home" PATH="$tmp/bin:$PATH" AGENT_UNLOAD_TIMEOUT=3 launchd/agent.sh "$@"
}
plist="$tmp/home/Library/LaunchAgents/com.readvault.app.plist"
value() { plutil -extract "$1" raw -o - "$plist"; }

# install waits for launchd to let the old agent go, writes the plist with
# every value escaped as given, then loads it.
origin='http://[::1]:8080/?a=1&b=<2>|"3"'
: >"$tmp/calls"
echo 2 >"$tmp/loaded-for"
status=0
READVAULT_API_ORIGIN=$origin agent install >/dev/null || status=$?
uid=$(id -u)
repo=$(cd .. && pwd)
if [ "$status" -ne 0 ]; then
	fail "agent.sh install exited $status"
elif [ "$(value EnvironmentVariables.READVAULT_API_ORIGIN)" != "$origin" ]; then
	fail "the plist's API origin is '$(value EnvironmentVariables.READVAULT_API_ORIGIN)'"
elif [ "$(value ProgramArguments.0)" != "$repo/deploy/launchd/run.sh" ] || [ "$(plutil -extract ProgramArguments raw -o - "$plist")" != 1 ]; then
	fail "the plist does not run only $repo/deploy/launchd/run.sh"
elif [ "$(value WorkingDirectory)" != "$repo" ] || [ "$(value EnvironmentVariables.READVAULT_LOG)" != "$tmp/home/Library/Logs/readvault.log" ]; then
	fail "the plist's folder or log is wrong"
elif [ "$(value EnvironmentVariables.READVAULT_PATH)" != "$tmp/bin:$PATH" ]; then
	fail "the plist does not carry the PATH agent.sh ran with"
elif [ "$(tr '\n' ';' <"$tmp/calls")" != "bootout gui/$uid/com.readvault.app;print gui/$uid/com.readvault.app;print gui/$uid/com.readvault.app;print gui/$uid/com.readvault.app;bootstrap gui/$uid $plist;" ]; then
	fail "agent.sh install called launchctl as: $(tr '\n' ';' <"$tmp/calls")"
else
	pass "agent.sh install unloads, waits, writes the plist and loads it"
fi

# When launchd never lets go, install stops before loading anything.
: >"$tmp/calls"
echo 99 >"$tmp/loaded-for"
status=0
agent install >/dev/null 2>"$tmp/err" || status=$?
if [ "$status" -ne 0 ] && grep -q 'still holds com.readvault.app after 3 s' "$tmp/err" && ! grep -q bootstrap "$tmp/calls"; then
	pass "agent.sh install gives up when launchd keeps the old agent"
else
	fail "agent.sh install with a stuck agent exited $status: $(cat "$tmp/err")"
fi

echo 0 >"$tmp/loaded-for"
status=0
agent uninstall >/dev/null || status=$?
if [ "$status" -eq 0 ] && [ ! -e "$plist" ]; then pass "agent.sh uninstall removes the plist"; else fail "agent.sh uninstall exited $status or left the plist"; fi

status=0
agent nonsense 2>/dev/null || status=$?
if [ "$status" -eq 2 ]; then pass "agent.sh rejects an unknown command"; else fail "agent.sh nonsense exited $status"; fi

if [ "$failures" -ne 0 ]; then
	echo "$failures failed" >&2
	exit 1
fi
echo "all deploy tests passed"
