#!/bin/bash
# Run by the com.readvault.app LaunchAgent (deploy/launchd/agent.sh): starts
# Colima when it is down, then the built app with `make serve`. launchd starts
# it at login and again whenever it stops. deploy/test.sh sources it to test
# the functions below.

# The app writes straight to READVAULT_LOG (set by the plist), opened for
# appending. While it runs, the log is checked every minute; past
# READVAULT_LOG_MAX_BYTES (10 MB by default) it is copied to LOG.1 and emptied
# in place, so the app keeps writing to the same file, from its start.
LOG=${READVAULT_LOG:-$HOME/Library/Logs/readvault.log}
LOG_MAX_BYTES=${READVAULT_LOG_MAX_BYTES:-10485760}
LOG_CHECK_SECONDS=60

rotate_log() {
	if [ "$(stat -f %z "$LOG" 2>/dev/null || echo 0)" -gt "$LOG_MAX_BYTES" ]; then
		cp -f "$LOG" "$LOG.1" 2>/dev/null && : 2>/dev/null >"$LOG" || true
	fi
}

watch_log() {
	while sleep "$LOG_CHECK_SECONDS"; do rotate_log; done
}

# Prints the PATH the login shell sets up (~/.zprofile: Homebrew, the QEMU
# that Colima runs on). It reads it after a marker, so whatever the profile
# prints is left out, and gives up after 10 seconds.
login_path() {
	local marker=__READVAULT_PATH__ out
	local shell=("${SHELL:-/bin/zsh}" -lc "printf '\\n$marker%s' \"\$PATH\"")
	if command -v perl >/dev/null; then
		out=$(perl -e 'alarm 10; exec @ARGV' "${shell[@]}" 2>/dev/null) || true
	else
		out=$("${shell[@]}" 2>/dev/null) || true
	fi
	case $out in
	*"$marker"*) printf '%s' "${out##*"$marker"}" ;;
	esac
}

main() {
	set -euo pipefail
	mkdir -p "$(dirname "$LOG")"
	rotate_log
	exec >>"$LOG" 2>&1
	cd "$(dirname "$0")/../.."

	if [ -z "${READVAULT_PATH:-}" ]; then
		echo "warning: this LaunchAgent was installed by an older version; run make agent-install again"
	fi

	# launchd starts with a bare PATH. Use the PATH make agent-install ran with
	# (READVAULT_PATH, where it found Node) and the login shell's.
	local lpath tool
	lpath=$(login_path)
	export PATH="${READVAULT_PATH:+$READVAULT_PATH:}${lpath:+$lpath:}/usr/bin:/bin:/usr/sbin:/sbin"
	for tool in colima docker node; do
		command -v "$tool" >/dev/null || {
			echo "$tool is not on PATH ($PATH); run make agent-install from a shell that finds it"
			exit 1
		}
	done

	echo "$(date '+%F %T') starting ReadVault"
	if ! colima status >/dev/null 2>&1; then
		colima start
	fi

	# Stopped with the rest of the app's process group when make serve ends.
	watch_log &

	# READVAULT_API_ORIGIN comes from the plist when make agent-install was
	# given an API_ORIGIN; otherwise the one in .env applies.
	exec make serve ${READVAULT_API_ORIGIN:+API_ORIGIN="$READVAULT_API_ORIGIN"}
}

if [ "${BASH_SOURCE[0]}" = "$0" ]; then
	main "$@"
fi
