#!/usr/bin/env python3
"""Start Power BI Learning Lab on this computer. Needs Python 3.8 or newer, nothing else.

  python start.py               http://localhost:8123, opens your browser
  python start.py --port 9000   another port
  python start.py --no-browser  do not open the browser
"""
import argparse, functools, http.server, os, sys, threading, webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    # Windows registry entries can map .js to text/plain, which blocks ES modules.
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
        ".svg": "image/svg+xml", ".csv": "text/csv", ".woff2": "font/woff2", ".md": "text/markdown",
        ".dax": "text/plain", ".pq": "text/plain", ".zip": "application/zip"}
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()
    def log_message(self, *args):
        pass

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--port", type=int, default=8123)
    ap.add_argument("--no-browser", action="store_true")
    a = ap.parse_args()
    try:
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), functools.partial(Handler, directory=ROOT))
    except OSError:
        sys.exit(f"Port {a.port} is in use. Close the other program or run: python start.py --port {a.port + 1}")
    url = f"http://localhost:{a.port}"
    print(f"Power BI Learning Lab is running at {url}\nKeep this window open. Press Ctrl+C to stop.", flush=True)
    if not a.no_browser:
        threading.Timer(0.6, webbrowser.open, [url]).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")

if __name__ == "__main__":
    main()
