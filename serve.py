"""Chạy thử website trên máy: địa chỉ gọn (/menu), trang 404 và security header giống hosting.

Trang biên tập (thư mục editor/) chỉ mở được ở đây, không nằm trong bản đưa lên hosting.
"""
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(BASE, "dist")
EDITOR = os.path.join(BASE, "editor")
EDITOR_FILES = {"editor.html", "editor.js", "editor.css"}


def load_headers():
    """Đọc khối "/*" trong dist/_headers (định dạng của Cloudflare)."""
    headers, active = [], False
    with open(os.path.join(ROOT, "_headers"), encoding="utf-8") as f:
        for line in f:
            if line.strip() and not line[0].isspace():
                active = line.strip() == "/*"
            elif active and ":" in line:
                name, value = line.split(":", 1)
                # HSTS không dùng cho localhost chạy http.
                if name.strip() != "Strict-Transport-Security":
                    headers.append((name.strip(), value.strip()))
    return headers


HEADERS = load_headers()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def translate_path(self, path):
        full = super().translate_path(path)
        name = os.path.relpath(full, ROOT)
        if name == "editor":
            name = "editor.html"
        if name in EDITOR_FILES:
            return os.path.join(EDITOR, name)
        if name == "_headers":
            return os.path.join(ROOT, "khong-phuc-vu")
        if not os.path.exists(full) and os.path.isfile(full + ".html"):
            return full + ".html"
        return full

    def end_headers(self):
        for name, value in HEADERS:
            self.send_header(name, value)
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_error(self, code, message=None, explain=None):
        page = os.path.join(ROOT, "404.html")
        if code != 404 or not os.path.isfile(page):
            return super().send_error(code, message, explain)
        with open(page, "rb") as f:
            body = f.read()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"Website:  http://localhost:{port}/", flush=True)
    print(f"Bien tap: http://localhost:{port}/editor.html", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
