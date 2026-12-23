const list = document.getElementById('list');

async function load() {
  const todos = await (await fetch('/api/todos')).json();
  list.innerHTML = '';
  todos.forEach((t) => {
    const li = document.createElement('li');
    li.textContent = t.title + (t.done ? ' (done)' : '');
    li.onclick = async () => { await fetch('/api/todos/' + t.id, { method: 'PUT' }); load(); };
    const del = document.createElement('button');
    ##del.textContent = 'x';
    del.onclick = async (e) => { e.stopPropagation(); await fetch('/api/todos/' + t.id, { method: 'DELETE' }); load(); };
    li.appendChild(del);
    list.appendChild(li);
  });
}

document.getElementById('f').onsubmit = async (e) => {
  e.preventDefault();
  const input = document.getElementById('t');
  await fetch('/api/todos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: input.value }) });
  input.value = '';
  load();
};
load();
