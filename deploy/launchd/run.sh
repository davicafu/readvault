#!/bin/bash
# Run by the com.readvault.app LaunchAgent (make agent-install): starts Colima
# when it is down, then the built app with `make serve`. launchd starts it at
# login and again whenever it stops; its output goes to
# ~/Library/Logs/readvault.log.
set -euo pipefail
cd "$(dirname "$0")/../.."

# launchd starts with a bare PATH. Homebrew's tools are in /usr/local/bin,
# the QEMU that Colima runs on in /opt/local/bin (MacPorts), Node 22 in
# ~/.local/node/bin.
export PATH="$HOME/.local/node/bin:/usr/local/bin:/opt/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

echo "$(date '+%F %T') starting ReadVault"
if ! colima status >/dev/null 2>&1; then
	colima start
fi

# READVAULT_API_ORIGIN comes from the plist when make agent-install was given
# an API_ORIGIN; otherwise the one in .env applies.
exec make serve ${READVAULT_API_ORIGIN:+API_ORIGIN="$READVAULT_API_ORIGIN"}
