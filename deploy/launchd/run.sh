#!/bin/bash
# Run by the com.readvault.app LaunchAgent (make agent-install): starts Colima
# when it is down, then the built app with `make serve`. launchd starts it at
# login and again whenever it stops. deploy/test.sh sources it to test the
# functions below.

# Output goes to READVAULT_LOG (set by the plist). It is rotated once it
# passes READVAULT_LOG_MAX_BYTES (10 MB by default), keeping one older file
# next to it, so it never grows without bound.
LOG=${READVAULT_LOG:-$HOME/Library/Logs/readvault.log}
LOG_MAX_BYTES=${READVAULT_LOG_MAX_BYTES:-10485760}

rotate_log() {
	if [ "$(stat -f %z "$LOG" 2>/dev/null || echo 0)" -gt "$LOG_MAX_BYTES" ]; then
		mv -f "$LOG" "$LOG.1" 2>/dev/null || true
	fi
}

# Appends each line to the log and checks its size every 200 lines. It never
# stops before its input ends: a failed write (a full disk, a removed folder)
# drops the line, as a dead reader would break the app's output. It ignores
# the signals that stop the app (make serve ends with kill 0), so it still
# writes the last lines.
write_log() {
	trap '' TERM INT HUP
	set +e
	local line n=0
	while IFS= read -r line || [ -n "$line" ]; do
		printf '%s\n' "$line" 2>/dev/null >>"$LOG"
		n=$((n + 1))
		if [ $((n % 200)) -eq 0 ]; then rotate_log; fi
	done
	return 0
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
	cd "$(dirname "$0")/../.."
	mkdir -p "$(dirname "$LOG")"
	rotate_log
	exec > >(write_log) 2>&1

	# launchd starts with a bare PATH. Use the PATH make agent-install ran with
	# (READVAULT_PATH, where it found Node) and the login shell's.
	local lpath
	lpath=$(login_path)
	export PATH="${READVAULT_PATH:+$READVAULT_PATH:}${lpath:+$lpath:}/usr/bin:/bin:/usr/sbin:/sbin"
	local tool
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

	# READVAULT_API_ORIGIN comes from the plist when make agent-install was
	# given an API_ORIGIN; otherwise the one in .env applies.
	exec make serve ${READVAULT_API_ORIGIN:+API_ORIGIN="$READVAULT_API_ORIGIN"}
}

if [ "${BASH_SOURCE[0]}" = "$0" ]; then
	main "$@"
fi
