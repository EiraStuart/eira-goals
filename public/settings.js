document.getElementById('request-notif').addEventListener('click', async ()=>{
  if (!('Notification' in window)) return alert('Notifications not supported');
  const p = await Notification.requestPermission();
  alert('Permission: '+p);
});

document.querySelectorAll('.swatch').forEach(s=>{
  s.addEventListener('click', ()=>{
    const c = s.dataset.color;
    localStorage.setItem('accent', c);
    document.documentElement.style.setProperty('--accent', c);
  });
});
