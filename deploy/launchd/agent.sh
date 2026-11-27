#!/bin/bash
# Usage: agent.sh install | uninstall | restart | plist <file>
#
# Manages the com.readvault.app LaunchAgent; make agent-install,
# agent-uninstall and agent-restart call it.
#   install    writes ~/Library/LaunchAgents/com.readvault.app.plist and
#              starts the agent, replacing one already loaded
#   uninstall  stops the agent and removes its plist
#   restart    restarts the agent's app
#   plist      only writes the plist to <file>
#
# The plist runs deploy/launchd/run.sh with READVAULT_API_ORIGIN (may be
# empty), READVAULT_LOG (default ~/Library/Logs/readvault.log) and this PATH.
# AGENT_UNLOAD_TIMEOUT is how long to wait, in seconds, for launchd to let a
# loaded agent go (30 by default).
set -euo pipefail

LABEL=com.readvault.app
here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$here/../.." && pwd)
plist=$HOME/Library/LaunchAgents/$LABEL.plist
log=${READVAULT_LOG:-$HOME/Library/Logs/readvault.log}
domain=gui/$(id -u)
unload_timeout=${AGENT_UNLOAD_TIMEOUT:-30}

usage() {
	echo "usage: $0 install | uninstall | restart | plist <file>" >&2
	exit 2
}

# plutil writes each value as given, escaped for the plist. -insert for the
# array: -replace on an array element adds one.
write_plist() {
	cp "$here/$LABEL.plist" "$1"
	plutil -insert ProgramArguments.0 -string "$repo/deploy/launchd/run.sh" "$1"
	plutil -replace WorkingDirectory -string "$repo" "$1"
	plutil -replace EnvironmentVariables.READVAULT_API_ORIGIN -string "${READVAULT_API_ORIGIN:-}" "$1"
	plutil -replace EnvironmentVariables.READVAULT_LOG -string "$log" "$1"
	plutil -replace EnvironmentVariables.READVAULT_PATH -string "$PATH" "$1"
	plutil -lint "$1" >/dev/null
}

# Unloads the agent, then waits until launchd has let it go: bootstrapping it
# again while launchd still holds it fails.
unload() {
	launchctl bootout "$domain/$LABEL" 2>/dev/null || true
	local i
	for ((i = 0; i < unload_timeout; i++)); do
		launchctl print "$domain/$LABEL" >/dev/null 2>&1 || return 0
		sleep 1
	done
	echo "launchd still holds $LABEL after $unload_timeout s" >&2
	return 1
}

case ${1:-} in
install)
	[ $# -eq 1 ] || usage
	unload
	mkdir -p "$(dirname "$plist")" "$(dirname "$log")"
	write_plist "$plist"
	launchctl bootstrap "$domain" "$plist"
	echo "started $LABEL; it answers once Colima and Postgres are up (log: $log)"
	;;
uninstall)
	[ $# -eq 1 ] || usage
	unload
	rm -f "$plist"
	echo "removed $LABEL"
	;;
restart)
	[ $# -eq 1 ] || usage
	launchctl kickstart -k "$domain/$LABEL"
	;;
plist)
	[ $# -eq 2 ] || usage
	write_plist "$2"
	;;
*)
	usage
	;;
esac
