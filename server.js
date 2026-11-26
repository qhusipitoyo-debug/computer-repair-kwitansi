const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'receipts.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// ---------- helpers ----------
function readReceipts() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function writeReceipts(list) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

function sendJSON(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

// ---------- API ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;

  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  // API routes
  if (pathname === '/api/receipts' && req.method === 'GET') {
    return sendJSON(res, 200, { receipts: readReceipts() });
  }

  const m = pathname.match(/^\/api\/receipts\/([^/]+)$/);
  if (m) {
    const id = m[1];
    const receipts = readReceipts();
    const receipt = receipts.find((r) => r.id === id);

    if (req.method === 'GET') {
      if (!receipt) return sendJSON(res, 404, { error: 'Receipt not found' });
      return sendJSON(res, 200, { receipt });
    }
    if (req.method === 'PUT') {
      if (!receipt) return sendJSON(res, 404, { error: 'Receipt not found' });
      const data = await readBody(req).catch(() => null);
      if (!data) return sendJSON(res, 400, { error: 'Invalid JSON' });
      const updated = {
        ...receipt,
        ...data,
        id: receipt.id,
        updatedAt: new Date().toISOString(),
      };
      const idx = receipts.findIndex((r) => r.id === id);
      receipts[idx] = updated;
      writeReceipts(receipts);
      return sendJSON(res, 200, { receipt: updated });
    }
    if (req.method === 'DELETE') {
      if (!receipt) return sendJSON(res, 404, { error: 'Receipt not found' });
      const remaining = receipts.filter((r) => r.id !== id);
      writeReceipts(remaining);
      return sendJSON(res, 200, { ok: true });
    }
  }

  if (pathname === '/api/receipts' && req.method === 'POST') {
    const data = await readBody(req).catch(() => null);
    if (!data) return sendJSON(res, 400, { error: 'Invalid JSON' });
    const receipts = readReceipts();
    const now = new Date().toISOString();
    const receipt = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      number: data.number || '',
      receivedFrom: data.receivedFrom || '',
      amount: Number(data.amount) || 0,
      amountWords: data.amountWords || '',
      inPaymentOf: data.inPaymentOf || '',
      date: data.date || '',
      notes: data.notes || '',
      jenis: data.jenis || '',
      perangkat: data.perangkat || '',
      gejala: data.gejala || '',
      tempat: data.tempat || '',
      createdAt: now,
      updatedAt: now,
    };
    receipts.unshift(receipt);
    writeReceipts(receipts);
    return sendJSON(res, 201, { receipt });
  }

  // ---------- static files ----------
  let filePath = pathname === '/' ? '/index.html' : pathname;
  const safePath = path.normalize(filePath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, safePath);
  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    const ext = path.extname(fullPath).toLowerCase();
    const mime = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'text/javascript',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.svg': 'image/svg+xml',
      '.ico': 'image/x-icon',
      '.txt': 'text/plain',
    }[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    fs.createReadStream(fullPath).pipe(res);
    return;
  }
  // fallback ke index.html (SPA)
  res.writeHead(200, { 'Content-Type': 'text/html' });
  fs.createReadStream(path.join(PUBLIC_DIR, 'index.html')).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Backend berjalan di http://localhost:${PORT}`);
});
