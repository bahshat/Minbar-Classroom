#!/bin/bash
cd "$(dirname "$0")"
python3 -m http.server 8000 >/tmp/minbar-classroom-server.log 2>&1 &
SERVER_PID=$!
sleep 1
open "http://localhost:8000/minbar_classroom.html"
echo "Minbar is running at http://localhost:8000/minbar_classroom.html"
echo "Keep this Terminal window open while teaching. Press Ctrl+C to stop."
wait $SERVER_PID
