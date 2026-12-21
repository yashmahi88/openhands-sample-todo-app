const http = require('http');
const fs = require('fs');
const path = require('path');

let todos = [];
let nextId = 1;

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => resolve(data ? JSON.parse(data) : {}));
  });
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];

  if (url === '/api/todos' && req.method === 'GET') return send(res, 200, todos);

  if (url === '/api/todos' && req.method === 'POST') {
    const { title } = await readBody(req);
    if (!title || !title.trim()) return send(res, 400, { error: 'title required' });
    const todo = { id: nextId++, title: title.trim(), done: false };
    todos.push(todo);
    return send(res, 201, todo);
  }

  const m = url.match(/^\/api\/todos\/(\d+)$/);
  if (m) {
    const id = Number(m[1]);
    const todo = todos.find((t) => t.id === id);
    if (!todo) return send(res, 404, { error: 'not found' });
    if (req.method === 'PUT') {
      todo.done = !todo.done;
      return send(res, 200, todo);
    }
    if (req.method === 'DELETE') {
      todos = todos.filter((t) => t.id !== id);
      return send(res, 200, { ok: true });
    }
  }

  const file = path.join(__dirname, 'frontend', url === '/' ? 'index.html' : url);
  if (file.startsWith(path.join(__dirname, 'frontend')) && fs.existsSync(file) && fs.statSync(file).isFile()) {
    res.writeHead(200, { 'Content-Type': file.endsWith('.js') ? 'text/javascript' : 'text/html' });
    return fs.createReadStream(file).pipe(res);
  }
  send(res, 404, { error: 'not found' });
});

if (require.main === module) {
  server.listen(process.env.PORT || 3000, () => console.log('listening on', process.env.PORT || 3000));
}
module.exports = server;
