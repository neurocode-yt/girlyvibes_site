"""Local-only preview of the built Girly Vibes website. No build or network service needed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import sys
import webbrowser
from urllib.parse import urlsplit
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1] / "dist" / "client"
ADDRESS = ("127.0.0.1", 4187)
URL = f"http://{ADDRESS[0]}:{ADDRESS[1]}/?lang=en"


class Preview(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-GV-Local", "storybook")
        super().end_headers()

    def send_head(self):
        route = urlsplit(self.path).path
        path = Path(self.translate_path(route))
        if not path.resolve().is_relative_to(ROOT.resolve()):
            return self.send_error(403)
        if route == "/api/youtube":
            self.send_response(204)
            self.end_headers()
            return None
        if path.is_dir():
            path = path / "index.html"
        elif not path.exists() and not path.suffix:
            path = path.with_suffix(".html")
        if not path.is_file() or not path.resolve().is_relative_to(ROOT.resolve()):
            return self.send_error(404)
        self.path = "/" + path.relative_to(ROOT).as_posix()
        return super().send_head()


if __name__ == "__main__":
    if not (ROOT / "index.html").is_file():
        sys.exit("Missing preview files. Build this project with npm run build first.")
    ThreadingHTTPServer.request_queue_size = 128
    try:
        host = ThreadingHTTPServer(ADDRESS, partial(Preview, directory=os.fspath(ROOT)))
    except OSError:
        with urlopen(URL, timeout=4) as check:
            if check.headers.get("X-GV-Local") != "storybook":
                sys.exit("Another program is using port 4187.")
        webbrowser.open(URL)
        sys.exit()
    print("Open", URL, flush=True)
    if "--open" in sys.argv:
        webbrowser.open(URL)
    with host:
        try:
            host.serve_forever()
        except KeyboardInterrupt:
            pass
