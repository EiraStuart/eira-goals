const goalsEl = document.getElementById('goals');

async function loadGoals(){
  const goals = await api('/api/goals');
  goalsEl.innerHTML = '';
  goals.forEach(g=>{
    const card = document.createElement('div'); card.className='card';
    const left = document.createElement('div'); left.className='left';
    left.innerHTML = `<strong>${escapeHtml(g.title)}</strong><div class='small'>${escapeHtml(g.description||'')}</div><div class='progress'>Progress: ${g.training_progress||0}</div>`;
    const actions = document.createElement('div'); actions.className='actions';

    const completeBtn = document.createElement('button'); completeBtn.textContent = g.completed ? 'Undo' : 'Complete';
    completeBtn.onclick = async ()=>{ await api('/api/goals/'+g.id, {method:'PUT', headers:{'content-type':'application/json'}, body: JSON.stringify({completed: g.completed ? 0 : 1})}); loadGoals(); };

    const trainBtn = document.createElement('button'); trainBtn.textContent='Train';
    trainBtn.onclick = async ()=>{
      trainBtn.disabled = true;
      try {
        const res = await api('/api/goals/'+g.id, {method:'PUT', headers:{'content-type':'application/json'}, body: JSON.stringify({training_progress:(g.training_progress||0)+1})});
        if (res && typeof res.training_progress !== 'undefined') {
          const p = left.querySelector('.progress'); if (p) p.textContent = 'Progress: ' + res.training_progress;
        }
        loadGoals();
      } catch(e){
        console.error(e);
        alert('Could not update progress');
      } finally { trainBtn.disabled = false; }
    };

    const delBtn = document.createElement('button'); delBtn.textContent='Delete';
    delBtn.onclick = async ()=>{ if(!confirm('Delete this goal?')) return; await api('/api/goals/'+g.id, {method:'DELETE'}); loadGoals(); };

    actions.appendChild(completeBtn); actions.appendChild(trainBtn); actions.appendChild(delBtn);
    card.appendChild(left); card.appendChild(actions);
    goalsEl.appendChild(card);

    if (g.notify_time) scheduleNotification(g);
  });
}

document.getElementById('addForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const description = document.getElementById('description').value.trim();
  const notify_time = document.getElementById('notify_time').value || null;
  if(!title) return alert('Enter a title');
  await api('/api/goals', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({title,description,notify_time})});
  document.getElementById('title').value=''; document.getElementById('description').value=''; document.getElementById('notify_time').value='';
  loadGoals();
});

loadGoals();
