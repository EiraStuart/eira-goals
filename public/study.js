const sessionsEl = document.getElementById('sessions');

async function loadSessions(){
  const sessions = await api('/api/sessions');
  sessionsEl.innerHTML = '';
  sessions.forEach(s=>{
    const card = document.createElement('div'); card.className='card';
    const left = document.createElement('div'); left.className='left';
    left.innerHTML = `<strong>${escapeHtml(s.title)}</strong><div class='small'>${new Date(s.date).toLocaleString()} • ${s.duration||0} min</div><div class='small'>${escapeHtml(s.notes||'')}</div>`;
    const actions = document.createElement('div'); actions.className='actions';
    const del = document.createElement('button'); del.textContent='Delete';
    del.onclick = async ()=>{ if(!confirm('Delete session?')) return; await api('/api/sessions/'+s.id, {method:'DELETE'}); loadSessions(); };
    actions.appendChild(del);
    card.appendChild(left); card.appendChild(actions);
    sessionsEl.appendChild(card);
  });
}

document.getElementById('sessionForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const date = document.getElementById('date').value;
  const duration = parseInt(document.getElementById('duration').value) || 0;
  const notes = document.getElementById('notes').value.trim();
  if(!title || !date) return alert('Title and date required');
  await api('/api/sessions', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({title,date,duration,notes})});
  document.getElementById('title').value=''; document.getElementById('date').value=''; document.getElementById('duration').value=''; document.getElementById('notes').value='';
  loadSessions();
});

loadSessions();
