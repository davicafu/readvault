#!/bin/bash
# Usage: run-together.sh 'first command' 'second command'
#
# Runs both commands (each with bash -c). When either ends, it stops the other,
# with everything else in this process group, and fails, so whatever
# supervises it (launchd for the LaunchAgent) starts both again. make serve
# runs the API and the web app with it. It polls because macOS's bash 3.2 has
# no wait -n; RUN_TOGETHER_POLL sets the interval in seconds (2 by default).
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

if kill -0 "$first" 2>/dev/null; then ended=$2; else ended=$1; fi
echo "stopped: $ended; stopping the other" >&2
exit 1
