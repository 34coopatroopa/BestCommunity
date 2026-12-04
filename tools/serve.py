"""Local dev server for the prototype (standard library only).

Usage:  python tools/serve.py [port]      -> http://localhost:8000

Same as `python -m http.server`, but with a larger connection queue (the default of 5
drops requests on Windows when the browser loads many files at once) and no caching,
so edits show up on refresh.
"""
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    with Server(("127.0.0.1", port), Handler) as httpd:
        print(f"Serving {ROOT} at http://localhost:{port}  (Ctrl+C to stop)")
        httpd.serve_forever()
