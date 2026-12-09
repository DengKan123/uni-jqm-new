#!/usr/bin/env python
"""Static server for the community page previews.

Serves `_ref/` at `/` and maps `/static/...` to `jqm_app/static/...`.
Usage: python preview_server.py [port]
"""
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

REF = Path(r"D:\jqm-uni-app\_ref")
APP_STATIC = Path(r"D:\jqm-uni-app\jqm_app\static")


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(REF), **kwargs)

    def translate_path(self, path):
        clean = unquote(urlparse(path).path)
        if clean.startswith("/static/"):
            return str(APP_STATIC / clean[len("/static/"):])
        return str(REF / clean.lstrip("/"))

    def log_message(self, fmt, *args):
        pass


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8899
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"preview server on http://127.0.0.1:{port}")
    server.serve_forever()
