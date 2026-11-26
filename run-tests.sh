#!/bin/sh
# Unit tests + real-browser click-through against a local static server.
cd "$(dirname "$0")"
node --test tests/*.test.js || exit 1
(python3 -m http.server 8123 >/dev/null 2>&1 & echo $! > /tmp/dorak-srv.pid)
sleep 1
node tests/e2e.js http://localhost:8123/ "${1:-/tmp/shots}"; rc=$?
kill $(cat /tmp/dorak-srv.pid) 2>/dev/null
exit $rc
