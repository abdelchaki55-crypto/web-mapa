(() => {
  'use strict';
  const API='https://bot-ark-production-a0afb716.up.railway.app/api/tribes/catalog';
  const records=new Map(),originalIds=new Set(Object.keys(TRIBE_DB));
  let page=1,query='',snapshot,search,timer,requestId=0;
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  const label=t=>t?.max_members==null?'Member count unavailable':t.servers.length===1?`${t.max_members} members`:`Up to ${t.max_members} members / server`;
  function remember(t){
    records.set(t.id,t);
    if(!TRIBE_DB[t.id])TRIBE_DB[t.id]={name:t.name,bloc:'1x tribes',offMap:true,crown:false,defaultServers:t.servers.map(s=>s.id),enemies:[],friendly:[],allies:[]};
  }
  function card(t){
    const b=el('button',undefined,'census-card');b.type='button';b.dataset.tribeId=t.id;b.setAttribute('aria-pressed',String(currentTribe===t.id));
    const heading=el('span',undefined,'census-card-heading'),info=TRIBE_DB[t.id];
    if(info?.logo){const img=el('img');img.src=info.logo;img.alt='';img.loading='lazy';img.addEventListener('error',()=>img.remove(),{once:true});heading.append(img);}
    heading.append(el('strong',t.name));b.append(heading,el('span',label(t),'census-count'));
    const servers=t.servers.map(s=>'#'+s.id);b.append(el('small',servers.length?servers.slice(0,3).join(' · ')+(servers.length>3?` · +${servers.length-3}`:''):`${getTribeServers(t.id).length} assigned servers`));
    b.addEventListener('click',()=>{remember(t);window.RaptorMap.showDetails(t.id);});return b;
  }
  function render(){
    if(!snapshot)return;
    const assigned=new Set([...originalIds].flatMap(id=>getTribeServers(id).map(raw=>parseServerToken(raw).cleanNum)));
    const online=[...assigned].reduce((sum,id)=>sum+Number(findServerMatch(id).NumPlayers||0),0);
    const total=document.getElementById('global-x1-players');if(total)total.textContent=`Active Players (${online})`;
    const list=document.getElementById('quick-tracked-list');list.replaceChildren(...snapshot.items.map(card));
    document.getElementById('asa-total-count').textContent=`${snapshot.total.toLocaleString()} tribes`;
    const controls=document.getElementById('census-pages');controls.replaceChildren();
    const previous=el('button','← Previous'),next=el('button','Next →');previous.type=next.type='button';previous.disabled=snapshot.page<=1;next.disabled=snapshot.page>=snapshot.pages;
    previous.addEventListener('click',()=>load(snapshot.page-1));next.addEventListener('click',()=>load(snapshot.page+1));
    controls.append(previous,el('span',`Page ${snapshot.page} / ${snapshot.pages}`),next);
    document.getElementById('census-status').textContent=`${snapshot.total.toLocaleString()} tribes · Member counts are per server, not players online.`;
  }
  function details(){
    const section=document.getElementById('census-details');if(!section)return;
    section.replaceChildren(el('h3','Tribe members by server'));
    const t=records.get(currentTribe);
    if(!t?.servers.length){section.append(el('p','Member count unavailable.'));return;}
    const list=el('div',undefined,'census-server-members');
    for(const s of t.servers){const row=el('div');row.append(el('span','#'+s.id),el('strong',`${s.members} members`));list.append(row);}
    section.append(list);
    if(t.servers.length>1)section.append(el('p','Counts are separate per server; members may appear on more than one server.'));
    const summary=document.getElementById('ui-tribe-srv-summary');summary.textContent=label(t);summary.className='text-xs font-bold text-sky-400 mt-0.5';
    // Keep live population in server cards; it is never a tribe membership count.
  }
  async function load(nextPage=1){
    const serial=++requestId;document.getElementById('census-status').textContent='Loading tribes…';
    try{
      const r=await fetch(`${API}?page=${nextPage}&q=${encodeURIComponent(query)}`,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error();const data=await r.json();if(serial!==requestId)return;
      for(const t of Object.values(data.known||{}))remember(t);data.items.forEach(remember);snapshot=data;page=data.page;render();details();
    }catch{if(serial===requestId)document.getElementById('census-status').textContent='Tribe member counts are temporarily unavailable. Try searching again.';}
  }
  async function externalSearch(){
    const input=document.getElementById('map-search'),q=input.value.trim(),box=document.getElementById('census-search-results');box.replaceChildren();box.hidden=true;if(!q)return;
    try{
      const r=await fetch(`${API}?q=${encodeURIComponent(q.replace(/^#/ ,''))}`,{signal:AbortSignal.timeout(15000)});if(!r.ok)return;const data=await r.json();
      if(input.value.trim()!==q||document.querySelector('[data-directory-mode="servers"][aria-pressed="true"]'))return;
      const extra=data.items.filter(t=>!originalIds.has(t.id));if(!extra.length)return;
      box.hidden=false;box.append(el('h2',`More 1x tribes (${data.total.toLocaleString()} matches)`));const grid=el('div',undefined,'census-results');
      for(const t of extra.slice(0,12)){remember(t);grid.append(card(t));}box.append(grid);
      if(data.total>12){const more=el('button','Browse all matching tribes →');more.type='button';more.addEventListener('click',()=>{search.value=query=q;load(1);search.scrollIntoView({block:'center'});search.focus();});box.append(more);}
    }catch{}
  }
  const previousRender=renderQuickTrackedList;
  renderQuickTrackedList=function(){if(snapshot)render();else previousRender();};
  const previousSelect=window.selectTribe;
  window.selectTribe=function(id,options){previousSelect(id,options);details();};
  document.addEventListener('DOMContentLoaded',()=>{
    const list=document.getElementById('quick-tracked-list');
    const field=el('label',undefined,'census-search');field.append(el('span','Search 1x tribes or server'));
    search=el('input');search.type='search';search.id='census-search';search.placeholder='Tribe name or server number…';field.append(search);list.before(field);
    const status=el('p','','census-status');status.id='census-status';status.setAttribute('role','status');field.after(status);
    const controls=el('div',undefined,'census-pages');controls.id='census-pages';list.after(controls);
    const section=el('section',undefined,'census-details');section.id='census-details';document.getElementById('ui-tribe-srv-summary').parentElement.after(section);
    const extra=el('section',undefined,'census-search-results');extra.id='census-search-results';extra.hidden=true;document.getElementById('map-search-results').after(extra);
    search.addEventListener('input',()=>{query=search.value.trim();clearTimeout(timer);timer=setTimeout(()=>load(1),250);});
    let globalTimer;document.getElementById('map-search').addEventListener('input',()=>{clearTimeout(globalTimer);globalTimer=setTimeout(externalSearch,300);});
    document.querySelectorAll('[data-directory-mode]').forEach(b=>b.addEventListener('click',()=>{extra.hidden=true;externalSearch();}));
    details();load();
  });
  window.RaptorCensus={records,label};
})();
