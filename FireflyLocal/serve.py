from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.request import ProxyHandler, build_opener
import webbrowser
import sys
import json
import threading
import subprocess
import atexit


class ResidentChat:
    def __init__(self):
        self.lock = threading.Lock()
        self.pipe = None

    def chat(self, request):
        with self.lock:
            if self.pipe is None or self.pipe.poll() is not None:
                exe = Path(__file__).resolve().parents[1] / 'FireflyUnity/Player/Firefly_Data/StreamingAssets/PlayHost/FireflyHost.exe'
                self.pipe = subprocess.Popen([str(exe), '--chat-pipe'], stdin=subprocess.PIPE,
                                             stdout=subprocess.PIPE, creationflags=subprocess.CREATE_NO_WINDOW)
            self.pipe.stdin.write(json.dumps(request, ensure_ascii=False).encode() + b'\n')
            self.pipe.stdin.flush()
            return json.loads(self.pipe.stdout.readline())

    def close(self):
        if self.pipe and self.pipe.poll() is None:
            self.pipe.stdin.close()


chat = ResidentChat()
atexit.register(chat.close)


class GameHandler(SimpleHTTPRequestHandler):
    def do_POST(self):
        address = '127.0.0.1:' + str(self.server.server_port)
        if (self.path != '/resident-chat' or self.headers.get('Host') != address
                or self.headers.get('Origin') != 'http://' + address
                or self.headers.get_content_type() != 'application/json'):
            self.send_error(403)
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= 32768:
                raise ValueError()
            request = json.loads(self.rfile.read(length))
            if not isinstance(request, dict) or request.get('kind') not in ('reply', 'lore'):
                raise ValueError()
            result = chat.chat(request)
        except (ValueError, OSError, RecursionError):
            self.send_error(503)
            return
        body = json.dumps(result, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        path = self.path.partition("?")[0]
        if path.endswith(("/", ".html", ".js", ".css")):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()


class GameServer(ThreadingHTTPServer):
    # Windows' SO_REUSEADDR permits a second active listener on the game port.
    allow_reuse_address = sys.platform != "win32"


def main():
    root = Path(__file__).resolve().parent
    address = ("127.0.0.1", 8752)
    url = "http://127.0.0.1:8752/firefly/"
    page = root / "firefly" / "index.html"
    if "--transfer" in sys.argv[1:]:
        url = "http://127.0.0.1:8752/transfer/index.html"
        page = root / "transfer" / "index.html"
    elif "--nocturne" in sys.argv[1:]:
        url += "?world=nocturne"
    elif "--yun" in sys.argv[1:]:
        url += "?world=yun"
    elif "--throne" in sys.argv[1:]:
        url += "?world=throne"
    elif "--selene" in sys.argv[1:]:
        url += "?world=selene"
    elif "--grove" in sys.argv[1:]:
        url += "?world=grove"
    elif "--ember" in sys.argv[1:]:
        url += "?world=ember"
    elif "--willowbrook" in sys.argv[1:]:
        url += "?world=willowbrook"
    handler = partial(GameHandler, directory=str(root))
    try:
        server = GameServer(address, handler)
    except OSError:
        opener = build_opener(ProxyHandler({}))
        try:
            with opener.open(url, timeout=2) as response:
                existing_game = response.read() == page.read_bytes()
        except (URLError, OSError):
            existing_game = False
        if existing_game:
            webbrowser.open(url)
            return
        raise SystemExit("8752 端口已被占用，请先关闭另一个本地服务再试。")

    with server:
        print(f"Firefly: {url}\nPress Ctrl+C to stop.", flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
