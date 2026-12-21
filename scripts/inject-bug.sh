#!/usr/bin/env bash
# Usage: scripts/inject-bug.sh [1|2|3]   (reset with: git checkout server.js)
cd "$(dirname "$0")/.."
case "${1:-1}" in
  1) sed -i 's/todo.done = !todo.done;/todo.done = true;/' server.js ;;
  2) sed -i "s/return send(res, 404, { error: 'not found' });\n    if (req.method === 'PUT')/X/; s/const todo = { id: nextId++, title: title.trim(), done: false };/const todo = { id: nextId++, title: title, done: false };/" server.js ;;
  3) sed -i 's/todos = todos.filter((t) => t.id !== id);/todos = todos.filter((t) => t.id === id);/' server.js ;;
esac
echo "bug $1 injected"
