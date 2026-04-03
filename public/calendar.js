const calendarEl = document.getElementById('calendar-list');

async function loadCalendar(){
  const sessions = await api('/api/sessions');
  // group by date (yyyy-mm-dd)
  const byDate = {};
  sessions.forEach(s=>{
    const d = new Date(s.date);
    const key = d.toISOString().slice(0,10);
    byDate[key] = byDate[key] || [];
    byDate[key].push(s);
  });
  const keys = Object.keys(byDate).sort();
  calendarEl.innerHTML = '';
  keys.forEach(k=>{
    const day = document.createElement('div'); day.className='card';
    const left = document.createElement('div'); left.className='left';
    left.innerHTML = `<strong>${k}</strong><div class='small'>${byDate[k].map(s=>escapeHtml(s.title)+ ' ('+ new Date(s.date).toLocaleTimeString()+')').join('<br/>')}</div>`;
    day.appendChild(left);
    calendarEl.appendChild(day);
  });
}

loadCalendar();
