from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import urllib.parse
from decimal import Decimal
from fractionalstd2inner.fractionals import Fraction
# Custom JSON encoder that can handle Decimal
class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return float(obj)  # Convert Decimal to float for JSON
        return super().default(obj)

class SimpleHandler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def do_POST(self):
        if self.path == '/calculate':
            try:
                # Read the request body
                content_length = int(self.headers['Content-Length'])
                post_data = self.rfile.read(content_length)
                
                # Parse the JSON data
                data = json.loads(post_data)
                print("Received date data:", data)
                
                # Extract the formatted dates from the request
                date1_formatted = data.get('date1_formatted')
                date2_formatted = data.get('date2_formatted')
                
                if not date1_formatted or not date2_formatted:
                    raise ValueError("Missing date data")
                
                # Try to import and run pdiff
                try:
                    from timediffz.timediffz import cdyears
                    result = Fraction(cdyears(date1_formatted, date2_formatted)).to_decimal()
                except ImportError:
                    # If module not found, return a mock result for testing
                    result = "365 days 23 hours 59 minutes (mock result - timediffz module not found)"
                    print("Warning: timediffz module not found, using mock result")
                
                print(f"Result: {result}")
                
                # Send JSON response with custom encoder
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                # Use the custom encoder to handle Decimal objects
                response = json.dumps({'difference': result}, cls=DecimalEncoder)
                self.wfile.write(response.encode())
                
            except Exception as e:
                print(f"Error: {e}")
                # Send 200 even on error to avoid HTTP error page
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                error_response = json.dumps({'difference': f'Error: {str(e)}'}, cls=DecimalEncoder)
                self.wfile.write(error_response.encode())
            
            return
        
        # If not /calculate, return 404 as JSON
        self.send_response(404)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps({'error': 'Not found'}).encode())

    def do_GET(self):
        # Handle root path - serve index.html
        if self.path == '/' or self.path == '/index.html':
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.end_headers()

            with open('index.html', 'rb') as f:
                self.wfile.write(f.read())
            return

        # Handle JavaScript files
        if self.path.endswith('.js'):
            try:
                with open('.' + self.path, 'rb') as f:
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/javascript')
                    self.end_headers()
                    self.wfile.write(f.read())
                return
            except:
                pass

        # Handle other files (like textures, etc)
        try:
            with open('.' + self.path, 'rb') as f:
                self.send_response(200)
                if self.path.endswith('.jpg') or self.path.endswith('.jpeg'):
                    self.send_header('Content-Type', 'image/jpeg')
                elif self.path.endswith('.png'):
                    self.send_header('Content-Type', 'image/png')
                elif self.path.endswith('.css'):
                    self.send_header('Content-Type', 'text/css')
                self.end_headers()
                self.wfile.write(f.read())
        except:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'File not found')

if __name__ == '__main__':
    server = HTTPServer(('localhost', 8000), SimpleHandler)
    print('Server running on http://localhost:8000')
    print('Press Ctrl+C to stop')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nServer stopped')