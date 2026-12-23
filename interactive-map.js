const MAP_NODES = [{"id":"suicide_squad","x":16.145833,"y":9.166667,"size":7.291667},{"id":"wdc","x":25.15625,"y":9.537037,"size":5.520833},{"id":"sk","x":5.3125,"y":20.833333,"size":3.541667},{"id":"123_human","x":5.416667,"y":35.925926,"size":4.895833},{"id":"llc","x":16.354167,"y":31.944444,"size":5.0},{"id":"auto_decay","x":16.197917,"y":49.351852,"size":4.791667},{"id":"tpg","x":5.625,"y":51.388889,"size":5.208333},{"id":"ceo","x":28.4375,"y":41.018519,"size":8.541667},{"id":"dtc","x":28.90625,"y":64.074074,"size":6.5625},{"id":"oblock","x":47.447917,"y":73.240741,"size":6.458333},{"id":"oz","x":64.84375,"y":24.166667,"size":4.791667},{"id":"most_wanted","x":73.697917,"y":27.87037,"size":6.770833},{"id":"boom_evil","x":59.427083,"y":42.037037,"size":8.333333},{"id":"goon_puff","x":78.541667,"y":43.425926,"size":5.729167},{"id":"woah_woah","x":76.354167,"y":55.740741,"size":4.0625},{"id":"bvs","x":94.6875,"y":38.333333,"size":4.791667},{"id":"lvsd","x":94.6875,"y":56.481481,"size":4.791667},{"id":"adat","x":84.21875,"y":5.277778,"size":5.416667},{"id":"emotional_damage","x":90.833333,"y":5.185185,"size":5.729167},{"id":"chillin","x":96.927083,"y":5.185185,"size":4.270833},{"id":"dalg","x":84.791667,"y":17.87037,"size":4.166667},{"id":"bd","x":91.510417,"y":17.87037,"size":4.166667},{"id":"irr","x":96.927083,"y":16.851852,"size":4.166667},{"id":"n3","x":4.479167,"y":80.648148,"size":6.979167},{"id":"100yes","x":12.447917,"y":83.148148,"size":8.229167},{"id":"bng","x":19.583333,"y":91.203704,"size":6.666667},{"id":"st6","x":81.09375,"y":90.277778,"size":5.729167},{"id":"wldd","x":88.645833,"y":88.055556,"size":7.916667},{"id":"oao","x":96.40625,"y":90.185185,"size":6.875}];

(() => {
  'use strict';
  // Use exact crops from the map; no expiring third-party image URLs.
  MAP_NODES.forEach(node => {
    if (TRIBE_DB[node.id]) TRIBE_DB[node.id].logo = `assets/logos/${node.id}.png`;
  });
  const originalSelect = window.selectTribe;
  const originalRender = renderQuickTrackedList;
  const buttons = new Map();
  const motion = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  function addListLogos() {
    document.querySelectorAll('#quick-tracked-list button, #offmap-tracked-list button').forEach(button => {
      const id = button.getAttribute('onclick')?.match(/selectTribe\('([^']+)'\)/)?.[1];
      const info = TRIBE_DB[id];
      const title = button.querySelector('span');
      if (!info?.logo || !title || title.parentElement.querySelector('img')) return;
      const img = document.createElement('img');
      img.src = info.logo; img.alt = ''; img.className = 'quick-tribe-logo';
      img.addEventListener('error', () => img.remove(), {once: true});
      const group = document.createElement('span'); group.className = 'quick-tribe-title';
      title.replaceWith(group); group.append(img, title);
    });
  }
  renderQuickTrackedList = function() { originalRender(); addListLogos(); };
  window.selectTribe = function(id,options) {
    if (!TRIBE_DB[id]) return;
    originalSelect(id,options);
    document.dispatchEvent(new CustomEvent('raptor-tribe-selected',{detail:{id}}));
    buttons.forEach((button, key) => button.setAttribute('aria-pressed', String(key === id)));
    const status = document.getElementById('map-selection');
    if (status) status.textContent = `Selected: ${TRIBE_DB[id].name} · ${TRIBE_DB[id].bloc}`;
    const avatar = document.querySelector('#ui-avatar-box img');
    if (avatar) avatar.addEventListener('error', () => {
      avatar.parentElement.textContent = TRIBE_DB[id].name.slice(0, 4).toUpperCase();
    }, {once:true});
  };
  function showDetails(id) {
    window.selectTribe(id);
    if (document.body.classList.contains('screenshot-mode')) window.toggleBottomPanel();
    const panel = document.getElementById('tribe-details-card');
    panel.classList.add('map-detail-focus');
    const heading = document.getElementById('ui-tribe-name');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    if (panel.getBoundingClientRect().top < 80 || panel.getBoundingClientRect().top > innerHeight - 100) panel.scrollIntoView({behavior:motion(),block:'start'});
  }
  document.addEventListener('DOMContentLoaded', () => {
    const layer = document.getElementById('map-hotspots');
    function rebuildNodes(nodes) {
    layer.replaceChildren();buttons.clear();
    nodes.filter(node=>!node.group).forEach(node => {
      const info = TRIBE_DB[node.id];
      if (!info) return;
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'map-hotspot';
      button.style.left = `${node.x}%`; button.style.top = `${node.y}%`; button.style.width = `${node.size}%`;
      button.title = info.name; button.setAttribute('aria-label', `View ${info.name} tribe details`);
      button.setAttribute('aria-controls','ui-tribe-name');
      button.setAttribute('aria-pressed',String(currentTribe === node.id));
      button.addEventListener('click', () => showDetails(node.id));
      layer.append(button); buttons.set(node.id,button);
    });
    }
    rebuildNodes(MAP_NODES);
    window.RaptorMap={setNodes:rebuildNodes,showDetails,highlight(ids){buttons.forEach((button,id)=>button.classList.toggle('search-match',ids.includes(id)));}};
    window.selectTribe(currentTribe);
  });
})();
