import http.server
import socketserver
import os
import urllib.parse
import json
from datetime import datetime

PORT = 8000
DATA_FILE = "replies_data.json"

class MyHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/reply':
            self.send_response(200)
            self.send_header('Content-type', 'text/html')
            self.end_headers()
            
            html = """
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>💌 Received Messages</title>
                <style>
                    body { background: #1a1a1a; color: #fff; font-family: sans-serif; padding: 2rem; max-width: 800px; margin: 0 auto; }
                    .card { background: #2a2a2a; padding: 1.5rem; margin-bottom: 1rem; border-radius: 8px; border-left: 4px solid #d4af37; }
                    .time { font-size: 0.8rem; color: #888; margin-bottom: 0.5rem; display: block; }
                    .msg { font-size: 1.2rem; line-height: 1.5; white-space: pre-wrap; }
                    h1 { border-bottom: 1px solid #444; padding-bottom: 1rem; }
                    .empty { color: #555; font-style: italic; }
                </style>
            </head>
            <body>
                <h1>Received Replies</h1>
            """
            
            if os.path.exists(DATA_FILE):
                try:
                    with open(DATA_FILE, "r", encoding="utf-8") as f:
                        replies = json.load(f)
                        # Show newest first
                        for reply in reversed(replies):
                            html += f"""
                            <div class="card">
                                <span class="time">{reply['timestamp']}</span>
                                <div class="msg">{reply['message']}</div>
                            </div>
                            """
                except Exception as e:
                    html += f"<p>Error reading file: {e}</p>"
            else:
                html += "<p class='empty'>No replies yet.</p>"
                
            html += "</body></html>"
            self.wfile.write(html.encode('utf-8'))
            return
        
        if self.path == '/love':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"message": "I Love You Too ❤️"}).encode('utf-8'))
            return

        return http.server.SimpleHTTPRequestHandler.do_GET(self)

    def do_POST(self):
        if self.path == '/submit-reply':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                message = data.get('message', '')
                
                if message.strip():
                    new_entry = {
                        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                        "message": message
                    }
                    
                    replies = []
                    if os.path.exists(DATA_FILE):
                        with open(DATA_FILE, "r", encoding="utf-8") as f:
                            try:
                                replies = json.load(f)
                            except json.JSONDecodeError:
                                replies = []
                    
                    replies.append(new_entry)
                    
                    with open(DATA_FILE, "w", encoding="utf-8") as f:
                        json.dump(replies, f, indent=4)
                        
                    self.send_response(200)
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({"status": "success"}).encode('utf-8'))
                else:
                    self.send_response(400)
                    self.end_headers()
                    
            except Exception as e:
                print(f"Error: {e}")
                self.send_response(500)
                self.end_headers()
            return

print(f"Server starting on http://localhost:{PORT}")
print(f"View replies at http://localhost:{PORT}/reply")

# Allow removing the address if it's in use
socketserver.TCPServer.allow_reuse_address = True

with socketserver.TCPServer(("", PORT), MyHandler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
