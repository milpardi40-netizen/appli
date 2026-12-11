#!/usr/bin/env python3
"""سرور استاتیک کورا‌هلث — با هدرهای ضدکش تا تغییرات فوراً دیده شوند."""

import argparse
import http.server
import os
import socketserver

MIME_FIX = {
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
    ".json": "application/json; charset=utf-8",
}


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        path = self.path.split("?")[0]
        if path.endswith("/") or path.endswith(".html") or "." not in os.path.basename(path):
            self.send_header("Cache-Control", "no-store, must-revalidate")
        else:
            self.send_header("Cache-Control", "no-cache, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def guess_type(self, path):
        ext = os.path.splitext(str(path))[1].lower()
        if ext in MIME_FIX:
            return MIME_FIX[ext]
        return super().guess_type(path)

    def log_message(self, fmt, *args):
        print("%s - %s" % (self.address_string(), fmt % args), flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=4173)
    parser.add_argument("--bind", default="0.0.0.0")
    args = parser.parse_args()

    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer((args.bind, args.port), Handler) as httpd:
        print(f"کورا‌هلث روی http://{args.bind}:{args.port} در حال اجراست", flush=True)
        httpd.serve_forever()


if __name__ == "__main__":
    main()
