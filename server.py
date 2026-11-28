#!/usr/bin/env python3
"""
HILLGUARD - Emergency Response Command Center Local Server
Starts a local HTTP server and automatically opens the dashboard.
"""
import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def log_message(self, format, *args):
        # Keep command line clean
        sys.stderr.write(f"[HILLGUARD CAD Server] {self.address_string()} - {format % args}\n")

def run():
    os.chdir(DIRECTORY)
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        url = f"http://localhost:{PORT}"
        print("=" * 60)
        print("  HILLGUARD – Emergency Response Command Center")
        print("  Region: Kodaikanal Hill Station Sector")
        print(f"  Live CAD Interface: {url}")
        print("=" * 60)
        print("Press Ctrl+C to stop server.\n")
        
        try:
            webbrowser.open(url)
        except Exception:
            pass

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nHILLGUARD Server shut down gracefully.")
            sys.exit(0)

if __name__ == "__main__":
    run()

