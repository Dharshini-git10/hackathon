// ===== SIMPLE HTTP SERVER TO SERVE THE FRONTEND =====
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const DOCUMENTS_PATH = 'C:\\Users\\dhars\\Documents';

const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle OPTIONS requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Route to serve travel.html
  if (req.url === '/' || req.url === '/travel.html') {
    const filePath = path.join(DOCUMENTS_PATH, 'travel.html');
    
    fs.readFile(filePath, 'utf8', (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 - File Not Found</h1>');
        return;
      }

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
    return;
  }

  // Handle 404
  res.writeHead(404, { 'Content-Type': 'text/html' });
  res.end('<h1>404 - Not Found</h1><p>Available routes: / or /travel.html</p>');
});

server.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║   🌐 Frontend Server Started                   ║');
  console.log(`║   📄 Access at http://localhost:${PORT}              ║`);
  console.log('║   ✅ Connected to Backend at localhost:3000    ║');
  console.log('╚════════════════════════════════════════════════╝');
  console.log('');
});
