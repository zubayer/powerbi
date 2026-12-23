#!/bin/sh
# Double-click on macOS to start Power BI Learning Lab. Needs Python 3.8 or newer.
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then exec python3 start.py "$@"; fi
echo "Python 3 was not found. Install it from https://www.python.org/downloads/ and try again."
