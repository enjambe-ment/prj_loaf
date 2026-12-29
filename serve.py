# 반죽이 산책 · 내 컴퓨터에서 열어 보는 서버
#   py serve.py          → http://localhost:8765/
#   py serve.py 8800     → 다른 포트 (실제 지도는 카카오에 등록한 8765에서만 떠요)
#
# 'py -m http.server'와 다른 점: 브라우저에게 "파일을 저장해 두지 말고 매번 새로 받아"라고 알려 줘요.
# 이 말이 없으면 브라우저가 예전 파일을 꺼내 써서, 고친 뒤 처음 열 때 새 파일과 섞여 화면이 비어요.
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Handler(SimpleHTTPRequestHandler):
    # 윈도우 설정에 따라 파일 종류를 잘못 알려 주는 일이 없게 직접 정해요
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
        '.svg': 'image/svg+xml', '.webp': 'image/webp', '.json': 'application/json',
    }

    def send_head(self):
        del self.headers['If-Modified-Since']   # 날짜만 보고 '안 바뀌었어'라고 답하지 않게 (되돌린 파일은 날짜가 더 옛날이에요)
        return super().send_head()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False   # 윈도우: 같은 포트에 서버 두 개가 겹쳐 켜지지 않게


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    os.chdir(os.path.dirname(os.path.abspath(__file__)))   # 어느 폴더에서 켜도 이 프로젝트를 열어요
    try:
        server = Server(('127.0.0.1', port), Handler)
    except OSError:
        sys.exit(f'{port} 포트를 이미 다른 서버가 쓰고 있어요. 그 서버를 끄고 다시 켜 주세요.')
    print(f'열렸어요: http://localhost:{port}/   (끄려면 Ctrl+C)', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
