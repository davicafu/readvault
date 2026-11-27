#!/bin/bash
# Usage: run-together.sh 'first command' 'second command'
#
# Runs both commands (each with bash -c). When either ends, it stops the other,
# with everything else in this process group, and fails, naming the commands
# that ended, so whatever supervises it (launchd for the LaunchAgent) starts
# both again. make serve runs the API and the web app with it. It polls
# because macOS's bash 3.2 has no wait -n; RUN_TOGETHER_POLL sets the
# interval in seconds (2 by default).
set -u
if [ $# -ne 2 ]; then
	echo "usage: $0 'first command' 'second command'" >&2
	exit 2
fi

trap 'kill 0' EXIT
bash -c "$1" &
first=$!
bash -c "$2" &
second=$!

while kill -0 "$first" 2>/dev/null && kill -0 "$second" 2>/dev/null; do
	sleep "${RUN_TOGETHER_POLL:-2}"
done

ended=()
kill -0 "$first" 2>/dev/null || ended+=("$1")
kill -0 "$second" 2>/dev/null || ended+=("$2")
for command in "${ended[@]}"; do
	echo "stopped: $command" >&2
done
echo "stopping the rest" >&2
exit 1
