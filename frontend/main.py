import os
from app import app
from wsgiref.simple_server import make_server

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    print(f"[CareerFlow CRM] Python Server listening on 0.0.0.0:{port}")
    httpd = make_server('0.0.0.0', port, app)
    httpd.serve_forever()
