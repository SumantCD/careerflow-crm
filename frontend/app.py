import os
import sys

# WSGI Application for Cloud Run Python buildpack & Gunicorn
def app(environ, start_response):
    path = environ.get('PATH_INFO', '/')
    
    # Cloud Run health check endpoints
    if path in ('/_ah/health', '/healthz', '/ping'):
        start_response('200 OK', [('Content-Type', 'text/plain')])
        return [b'OK']

    # Security check: resolve clean file path
    base_dir = os.path.dirname(os.path.abspath(__file__))
    relative_path = path.lstrip('/')
    if not relative_path or relative_path.endswith('/'):
        relative_path = os.path.join(relative_path, 'index.html')

    file_path = os.path.join(base_dir, relative_path)

    # SPA Fallback: if requested file doesn't exist, serve index.html
    if not os.path.exists(file_path) or os.path.isdir(file_path):
        file_path = os.path.join(base_dir, 'index.html')

    ext = os.path.splitext(file_path)[1].lower()
    content_types = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
        '.mjs': 'application/javascript; charset=utf-8',
        '.ts': 'application/javascript; charset=utf-8',
        '.tsx': 'application/javascript; charset=utf-8',
        '.json': 'application/json; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.ico': 'image/x-icon',
        '.txt': 'text/plain; charset=utf-8'
    }
    content_type = content_types.get(ext, 'application/octet-stream')

    try:
        with open(file_path, 'rb') as f:
            content = f.read()
        start_response('200 OK', [
            ('Content-Type', content_type),
            ('Cache-Control', 'no-cache' if ext == '.html' else 'public, max-age=3600')
        ])
        return [content]
    except Exception as e:
        start_response('500 Internal Server Error', [('Content-Type', 'text/plain')])
        return [str(e).encode('utf-8')]

if __name__ == '__main__':
    from wsgiref.simple_server import make_server
    port = int(os.environ.get('PORT', 8080))
    print(f"Starting server on 0.0.0.0:{port}")
    httpd = make_server('0.0.0.0', port, app)
    httpd.serve_forever()
