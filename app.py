from http.server import HTTPServer, BaseHTTPRequestHandler
import json
from timediffz.timediffz import cddays, cdseconds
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
                from datetime import datetime, timedelta
                def to_datetime(date_arr):
                    y, m, d, h, minute, s, subsec, unitsubsec = date_arr
                    # Convert subsecond to microseconds
                    microseconds = int(subsec * (1_000_000 / unitsubsec))
                    return datetime(y, m, d, h, minute, s, microseconds)
                # Example dates
                dt1 = to_datetime(date1_formatted)
                dt2 = to_datetime(date2_formatted)
                difference_datetime = dt2 - dt1
                # Try to import and run pdiff
                result = Fraction(cddays(date1_formatted, date2_formatted,count_ls_param=False)).to_decimal()
                # Use the custom encoder to handle Decimal objects
                response_data = {
                    "difference": result,
                    "datetime_difference": difference_datetime.total_seconds()/86400,
                    "date1": date1_formatted,
                    "date2": date2_formatted
                }

                response = json.dumps(response_data, cls=DecimalEncoder)

                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()

                self.wfile.write(response.encode('utf-8'))
                return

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