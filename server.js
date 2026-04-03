const http = require('http');
const url = require('url');
const path = require('path');
const fs = require('fs');

// Auth config - change these to your desired username/password
const USERS = {
  'admin': 'password123',  // Change these credentials!
  'user': 'user123'
};

let goals = [];
let sessions = [];
let goalId = 1;
let sessionId = 1;
let activeSessions = {}; // Simple token storage

const PORT = process.env.PORT || 3000;

function generateToken() {
  return Math.random().toString(36).substr(2) + Date.now().toString(36);
}

function requireAuth(token) {
  return token && activeSessions[token];
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;
  const token = req.headers.authorization ? req.headers.authorization.replace('Bearer ', '') : null;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Login endpoint (no auth required)
  if (req.method === 'POST' && pathname === '/api/login') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { username, password } = JSON.parse(body);
        if (USERS[username] && USERS[username] === password) {
          const token = generateToken();
          activeSessions[token] = { username, loginTime: Date.now() };
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ token, message: 'Login successful' }));
        } else {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'Invalid credentials' }));
        }
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Invalid request' }));
      }
    });
    return;
  }

  // Logout endpoint
  if (req.method === 'POST' && pathname === '/api/logout') {
    if (token && activeSessions[token]) {
      delete activeSessions[token];
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Logged out' }));
    return;
  }

  // Public files (login.html, assets, test page)
  if (pathname === '/' || pathname === '/login.html' || pathname === '/login' || 
      pathname.includes('assets') || pathname === '/login.css' || pathname === '/test-login.html') {
    serveFile(res, path.join(__dirname, 'public', pathname === '/' || pathname === '/login' ? 'login.html' : pathname));
    return;
  }

  // All other routes require authentication
  if (!requireAuth(token)) {
    if (pathname.startsWith('/api/')) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Unauthorized' }));
    } else {
      // Redirect to login
      res.writeHead(302, { 'Location': '/login.html' });
      res.end();
    }
    return;
  }

  // Protected API routes
  if (req.method === 'GET' && pathname === '/api/goals') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(goals));
  } else if (req.method === 'POST' && pathname === '/api/goals') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const { title, description, notify_time } = JSON.parse(body);
      const goal = { id: goalId++, title, description: description || '', completed: 0, training_progress: 0, notify_time: notify_time || null, created_at: new Date().toISOString() };
      goals.push(goal);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(goal));
    });
  } else if (req.method === 'PUT' && pathname.startsWith('/api/goals/')) {
    const id = parseInt(pathname.split('/')[3]);
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const goal = goals.find(g => g.id === id);
      if (!goal) { res.writeHead(404); res.end(); return; }
      Object.assign(goal, JSON.parse(body));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(goal));
    });
  } else if (req.method === 'DELETE' && pathname.startsWith('/api/goals/')) {
    const id = parseInt(pathname.split('/')[3]);
    goals = goals.filter(g => g.id !== id);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true }));
  } else if (req.method === 'GET' && pathname === '/api/sessions') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(sessions));
  } else if (req.method === 'POST' && pathname === '/api/sessions') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const { title, date, duration, notes } = JSON.parse(body);
      const session = { id: sessionId++, title, date, duration: duration || 0, notes: notes || '', created_at: new Date().toISOString() };
      sessions.push(session);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(session));
    });
  } else if (req.method === 'DELETE' && pathname.startsWith('/api/sessions/')) {
    const id = parseInt(pathname.split('/')[3]);
    sessions = sessions.filter(s => s.id !== id);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true }));
  } else if (pathname === '/' || pathname === '' || pathname.endsWith('.html')) {
    serveFile(res, path.join(__dirname, 'public', pathname === '/' ? 'index.html' : pathname));
  } else {
    const filePath = path.join(__dirname, 'public', pathname);
    serveFile(res, filePath);
  }
});

function serveFile(res, filePath) {
  if (!fs.existsSync(filePath)) { res.writeHead(404); res.end('Not found'); return; }
  const ext = path.extname(filePath);
  const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' }[ext] || 'text/plain';
  res.writeHead(200, { 'Content-Type': mime });
  res.end(fs.readFileSync(filePath));
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on port ${PORT}`);
  console.log(`Default credentials: admin/password123 or user/user123`);
});
