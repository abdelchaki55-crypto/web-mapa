(() => {
  'use strict';
  const paths={map:'M5 6h.01M19 6h.01M12 18h.01M6 6h12M6 7l5 10M18 7l-5 10',tools:'M14 6a5 5 0 0 0-6 6l-5 5a2 2 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-4 3-3-3 3-4Z',loot:'m3 7 9-4 9 4v11l-9 4-9-4V7Zm0 0 9 4 9-4M12 11v11',news:'M4 3h16v18H4zM8 7h8M8 11h8M8 15h5',fame:'M8 3h8v7a4 4 0 0 1-8 0V3ZM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 2v5m-4 2h8',santa:'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9H8a3 3 0 1 1 3-3l1 3Zm0 0h4a3 3 0 1 0-3-3l-1 3Z',discord:'M5 6c4-2 10-2 14 0l2 12-5 2-1-3H9l-1 3-5-2L5 6Zm4 5h.01M15 11h.01M8 15c3 2 5 2 8 0'};
  function icon(key){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.innerHTML=`<path d="${paths[key]}"/>`;return svg;}
  function init(){
    const body=document.body,nav=document.querySelector('.site-tabs'),header=document.querySelector('body > header');
    if(!nav||!header)return;
    nav.id='command-navigation';
    nav.querySelector('a[href^="https://discord.gg/"]')?.classList.add('discord-join');
    const keys={'./':'map','tools.html':'tools','genesis-loot.html':'loot','news.html':'news','hall-of-fame.html':'fame','santa.html':'santa'};
    for(const a of nav.querySelectorAll('a'))a.prepend(icon(a.classList.contains('discord-join')?'discord':keys[a.getAttribute('href')]||'map'));
    const caption=document.createElement('p');caption.className='command-nav-caption';caption.textContent='COMMUNITY';nav.querySelector('.discord-join')?.before(caption);
    const note=document.createElement('p');note.className='command-nav-note';note.textContent='Raptor News\nARK Official 1x PvP\nCommunity intelligence';nav.append(note);
    const invite=nav.querySelector('.discord-join')?.cloneNode(true);if(invite){invite.className='command-discord';header.append(invite);}
    const menu=document.createElement('button');menu.type='button';menu.className='command-menu';menu.textContent='☰';menu.setAttribute('aria-label','Open navigation');menu.setAttribute('aria-controls',nav.id);menu.setAttribute('aria-expanded','false');
    const close=()=>{nav.classList.remove('menu-open');menu.setAttribute('aria-expanded','false');};
    menu.addEventListener('click',()=>{const open=nav.classList.toggle('menu-open');menu.setAttribute('aria-expanded',String(open));});header.prepend(menu);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))close();});
    const sizeHeader=()=>body.style.setProperty('--command-header-height',`${header.offsetHeight}px`);sizeHeader();new ResizeObserver(sizeHeader).observe(header);
    if(document.getElementById('map-viewport')){
      body.classList.add('command-map-page');
      const main=document.querySelector('body > main'),map=document.querySelector('.map-wrapper'),details=document.getElementById('tribe-details-card'),servers=document.getElementById('tribe-servers-card');
      const heading=document.createElement('div');heading.className='command-heading';heading.innerHTML='<div><p class="command-eyebrow">ARK OFFICIAL 1x PVP</p><h1><span aria-hidden="true">//</span> Tribe Map</h1><p>Tribe intelligence & server activity</p></div><div class="command-live-status"></div>';
      for(const id of ['live-status-pill','global-x1-players']){const el=document.getElementById(id);if(el)heading.lastElementChild.append(el);}
      main.prepend(heading);
      const grid=document.createElement('div');grid.className='command-dashboard';const column=document.createElement('div');column.className='command-map-column';const rail=document.createElement('aside');rail.className='command-rail';rail.setAttribute('aria-label','Selected tribe and servers');main.append(grid);grid.append(column,rail);column.append(map);rail.append(details,servers);
      const online=document.createElement('section');online.className='command-online-card';online.setAttribute('aria-label','Players online across tracked servers');
      online.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="9" r="4"/><circle cx="6" cy="12" r="3"/><circle cx="26" cy="12" r="3"/><path d="M9 28v-6a7 7 0 0 1 14 0v6H9ZM1 27v-5a5 5 0 0 1 7-5v10H1Zm23 0V17a5 5 0 0 1 7 5v5h-7Z"/></svg><div><h2>Current Online</h2><strong id="command-online-value">—</strong><p>Tracked 1x servers</p><small id="command-online-status">Waiting for live data</small></div>';
      const alerts=document.createElement('section');alerts.className='command-pop-alerts';alerts.hidden=true;alerts.setAttribute('aria-label','High population alerts');
      alerts.innerHTML='<h2>⚠ High population</h2><p>Tracked servers above 60 players</p><div class="command-alert-list" aria-live="polite"></div>';
      rail.prepend(online,alerts);
      document.addEventListener('raptor-servers-updated',e=>{
        const available=e.detail?.available,value=online.querySelector('strong'),status=online.querySelector('small');
        if(!available){online.classList.add('data-delayed');status.textContent='Live update unavailable';alerts.hidden=true;return;}
        online.classList.remove('data-delayed');
        const tracked=new Set(Object.keys(TRIBE_DB).flatMap(id=>getTribeServers(id).map(raw=>parseServerToken(raw).cleanNum)));
        const records=new Map();
        for(const row of e.detail.servers||[]){const match=String(row.Name||row.SessionName||'').match(/(\d{3,5})(?:\s*-\s*\(v[^)]+\))?$/);if(match&&tracked.has(match[1])&&Number.isFinite(Number(row.NumPlayers)))records.set(match[1],row);}
        value.textContent=new Intl.NumberFormat().format([...records.values()].reduce((sum,r)=>sum+Math.max(0,Number(r.NumPlayers)),0));status.textContent='Live · '+records.size+' unique servers';
        const high=[...records].filter(([,r])=>Number(r.NumPlayers)>60).sort((a,b)=>Number(b[1].NumPlayers)-Number(a[1].NumPlayers));
        const list=alerts.querySelector('.command-alert-list');list.replaceChildren();alerts.hidden=!high.length;
        for(const [id,row] of high){const button=document.createElement('button');button.type='button';button.className=Number(row.NumPlayers)>=Number(row.MaxPlayers||70)?'is-full':'';const name=document.createElement('strong');name.textContent='#'+id;const count=document.createElement('span');count.textContent=row.NumPlayers+'/'+(row.MaxPlayers||70);button.append(name,count);button.setAttribute('aria-label',`Find server ${id}, ${count.textContent} players`);button.addEventListener('click',()=>{const search=document.getElementById('map-search');search.value=id;search.dispatchEvent(new Event('input',{bubbles:true}));search.focus({preventScroll:true});search.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});});list.append(button);}
      });
      const history=document.querySelector('.server-history');if(history)column.append(history);
      document.getElementById('quick-tracked-list')?.addEventListener('click',e=>{if(e.target.closest('button'))requestAnimationFrame(()=>details.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}));});
      const search=document.getElementById('map-search');if(search)search.placeholder='Search tribe or server…';
      const toolbar=document.querySelector('.map-toolbar');const legend=document.createElement('div');legend.className='command-legend';legend.setAttribute('aria-label','Map relationship legend');legend.innerHTML='<span><i class="enemy"></i>Enemy</span><span><i class="friendly"></i>Friendly</span><span><i class="ally"></i>Ally</span>';toolbar.append(legend);
      const meta=document.createElement('div');meta.className='command-map-meta';
      for(const selector of ['.map-sync-status','.map-refresh']){const el=map.querySelector(selector);if(el)meta.append(el);}
      if(meta.childElementCount)map.querySelector('#map-viewport').before(meta);
    }
  }
  if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
