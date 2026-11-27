#!/bin/bash
# Run by the com.readvault.app LaunchAgent (make agent-install): starts Colima
# when it is down, then the built app with `make serve`. launchd starts it at
# login and again whenever it stops.
set -euo pipefail
cd "$(dirname "$0")/../.."

# Output goes to READVAULT_LOG (set by the plist). It is rotated once it
# passes READVAULT_LOG_MAX_BYTES (10 MB by default), keeping one older file
# next to it, so it never grows without bound.
LOG=${READVAULT_LOG:-$HOME/Library/Logs/readvault.log}
LOG_MAX_BYTES=${READVAULT_LOG_MAX_BYTES:-10485760}

rotate_log() {
	if [ "$(stat -f %z "$LOG" 2>/dev/null || echo 0)" -gt "$LOG_MAX_BYTES" ]; then
		mv -f "$LOG" "$LOG.1"
	fi
}

# Appends each line to the log and checks its size every 200 lines. It
# ignores the signals that stop the app (make serve ends with kill 0), so it
# writes the last lines and ends once their output closes.
write_log() {
	trap '' TERM INT HUP
	local line n=0
	while IFS= read -r line || [ -n "$line" ]; do
		printf '%s\n' "$line" >>"$LOG"
		n=$((n + 1))
		if [ $((n % 200)) -eq 0 ]; then rotate_log; fi
	done
}

mkdir -p "$(dirname "$LOG")"
rotate_log
exec > >(write_log) 2>&1

# launchd starts with a bare PATH. Use the PATH make agent-install ran with
# (READVAULT_PATH, where it found Node) and the login shell's, which adds
# what ~/.zprofile sets up, such as Homebrew and the QEMU that Colima runs on.
login_path=$("${SHELL:-/bin/zsh}" -lc 'printf %s "$PATH"' 2>/dev/null || true)
export PATH="${READVAULT_PATH:+$READVAULT_PATH:}${login_path:+$login_path:}/usr/bin:/bin:/usr/sbin:/sbin"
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

# READVAULT_API_ORIGIN comes from the plist when make agent-install was given
# an API_ORIGIN; otherwise the one in .env applies.
exec make serve ${READVAULT_API_ORIGIN:+API_ORIGIN="$READVAULT_API_ORIGIN"}
