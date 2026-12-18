// One visit per browser after 30 minutes of inactivity. No identifiers or precise coordinates.
(async () => {
  const key = 'youxin-visitor-v1';
  const now = Date.now();
  const name = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zone = Object.hasOwn(visitorZones, name) ? name : 'UTC';
  let local = false;
  if (['127.0.0.1', 'localhost'].includes(location.hostname)) {
    try {
      const response = await fetch(location.pathname, {method: 'HEAD', cache: 'no-store'});
      local = response.headers.get('X-Homepage-Visits') === '1';
    } catch {}
  }
  async function record() {
    let state = {};
    try { state = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
    let visits;
    if (local) {
      try {
        const repeat = now - state.shared < 1800000;
        const response = await fetch('/api/visits', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify(repeat ? null : zone)
        });
        if (!response.ok) throw Error();
        visits = await response.json();
        state.shared = now;
        document.getElementById('browser-scope').hidden = true;
        document.getElementById('preview-scope').hidden = false;
      } catch { visits = null; }
    }
    if (!visits) {
      visits = state.visits || {};
      if (!state.last || now - state.last >= 1800000) visits[zone] = (visits[zone] || 0) + 1;
      state.visits = visits;
      state.last = now;
    }
    try { localStorage.setItem(key,JSON.stringify(state)); } catch {}
    return visits;
  }
  const visits = navigator.locks ? await navigator.locks.request(key,record) : await record();
  const entries = Object.entries(visits).filter(([id,count]) =>
    (Object.hasOwn(visitorZones,id) || id === 'UTC') && Number.isSafeInteger(count) && count > 0
  ).sort((a,b)=>b[1]-a[1]);
  document.getElementById('visit-count').textContent = entries.reduce((sum,[,n])=>sum+n,0).toLocaleString();
  document.getElementById('zone-count').textContent = entries.length;
  for (const [id,count] of entries) {
    const row = document.createElement('li');
    const value = document.createElement('span');
    value.textContent = count.toLocaleString();
    row.append(id.replaceAll('_',' '),value);
    document.getElementById('zone-list').append(row);
    if (!visitorZones[id]) continue;
    const [x,y] = visitorZones[id];
    const mark = document.createElement('span');
    mark.className = 'map-point';
    mark.style.left = (100*x/720)+'%';
    mark.style.top = (100*y/292)+'%';
    mark.title = id+' '+count;
    document.getElementById('map-points').append(mark);
  }
})();
