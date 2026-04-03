const trainList = document.getElementById('train-list');

async function loadTrain(){
  const goals = await api('/api/goals');
  trainList.innerHTML = '';
  goals.forEach(g=>{
    const card = document.createElement('div'); card.className='card';
    const left = document.createElement('div'); left.className='left';
    left.innerHTML = `<strong>${escapeHtml(g.title)}</strong><div class='small'>Progress: ${g.training_progress||0}</div>`;
    const actions = document.createElement('div'); actions.className='actions';
    const trainBtn = document.createElement('button'); trainBtn.textContent='Train';
    trainBtn.onclick = async ()=>{
      trainBtn.disabled = true;
      try{
        const res = await api('/api/goals/'+g.id, {method:'PUT', headers:{'content-type':'application/json'}, body: JSON.stringify({training_progress:(g.training_progress||0)+1})});
        if (res && typeof res.training_progress !== 'undefined'){
          const p = left.querySelector('.small'); if (p) p.textContent = 'Progress: ' + res.training_progress;
        }
        loadTrain();
      } catch(e){
        console.error(e);
        alert('Could not update training progress');
      } finally { trainBtn.disabled = false; }
    };
    actions.appendChild(trainBtn);
    card.appendChild(left); card.appendChild(actions);
    trainList.appendChild(card);
  });
}

loadTrain();
