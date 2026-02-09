// Simple static SPA: section navigation via hashes + catalog filtering + favorites in localStorage.
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

const products = [
  {id:'p1', name:'Lacroix', price:'1 000 000 UZS', tag:'NEW', cat:'watches'},
  {id:'p2', name:'Emporium', price:'8 000 000 UZS', tag:'NEW', cat:'rings'},
  {id:'p3', name:'CELINE', price:'3 500 000 UZS', tag:'NEW', cat:'earrings'},
  {id:'p4', name:'GlowLocket', price:'6 000 000 UZS', tag:'NEW', cat:'necklaces'},
  {id:'p5', name:'GleamGrace', price:'1 500 000 UZS', tag:'NEW', cat:'rings'},
  {id:'p6', name:'Swarovski Jewelry', price:'3 150 000 UZS', tag:'NEW', cat:'earrings'},
  {id:'p7', name:'SOKOLOV', price:'1 800 000 UZS', tag:'NEW', cat:'earrings'},
  {id:'p8', name:'Tissot Porsche', price:'4 500 000 UZS', tag:'NEW', cat:'watches'},
  {id:'p9', name:'LOVE', price:'1 250 000 UZS', tag:'NEW', cat:'rings'},
  {id:'p10', name:'ROLEX', price:'10 500 000 UZS', tag:'NEW', cat:'watches'},
];

const LS_KEY = 'rossa_favs_v1';
const getFavs = () => new Set(JSON.parse(localStorage.getItem(LS_KEY) || '[]'));
const setFavs = (set) => localStorage.setItem(LS_KEY, JSON.stringify(Array.from(set)));

function cardTemplate(p){
  const el = document.createElement('article');
  el.className = 'cardp';
  el.dataset.id = p.id;
  el.dataset.cat = p.cat;
  el.innerHTML = `
    <span class="badge">${p.tag || ''}</span>
    <button class="fav" type="button" aria-label="В избранное">♡</button>
    <div class="cardp__img" aria-hidden="true"></div>
    <div>
      <div class="cardp__name">${p.name}</div>
      <div class="cardp__price">${p.price}</div>
    </div>
  `;
  // open product modal by clicking anywhere except heart
  el.addEventListener('click', (e) => {
    if(e.target.closest('.fav')) return;
    openProduct(p.id);
  });
  el.querySelector('.fav').addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFav(p.id);
    syncFavIcons();
    renderFavs();
  });
  return el;
}

function mountGrids(){
  const popular = $('#popularGrid');
  const catalog = $('#catalogGrid');

  if(popular) {
    products.slice(0,10).forEach(p => popular.appendChild(cardTemplate(p)));
  }
  if(catalog) {
    products.forEach(p => catalog.appendChild(cardTemplate(p)));
  }

  syncFavIcons();
}

function syncFavIcons(){
  const favs = getFavs();
  $$('[data-id] .fav').forEach(btn => {
    const id = btn.closest('[data-id]').dataset.id;
    btn.textContent = favs.has(id) ? '♥' : '♡';
    btn.setAttribute('aria-pressed', favs.has(id) ? 'true' : 'false');
  });
}

function toggleFav(id){
  const favs = getFavs();
  favs.has(id) ? favs.delete(id) : favs.add(id);
  setFavs(favs);
}

function filterCatalog(filter){
  $$('.chip').forEach(c => c.classList.toggle('is-active', c.dataset.filter === filter));
  $$('#catalogGrid [data-id]').forEach(card => {
    const ok = filter === 'all' || card.dataset.cat === filter;
    card.style.display = ok ? '' : 'none';
  });
}

function wireFilters(){
  $$('.chip').forEach(ch => ch.addEventListener('click', () => filterCatalog(ch.dataset.filter)));
}

function openDialog(dlg){
  if(!dlg) return;
  if(typeof dlg.showModal === 'function') dlg.showModal();
  else dlg.setAttribute('open', 'open');
}

function closeDialog(dlg){
  if(!dlg) return;
  if(typeof dlg.close === 'function') dlg.close();
  else dlg.removeAttribute('open');
}

function openProduct(id){
  const p = products.find(x => x.id === id);
  if(!p) return;
  $('#productTitle').textContent = p.name;
  $('#productPrice').textContent = p.price;
  $('#toFavBtn').onclick = () => { toggleFav(id); syncFavIcons(); renderFavs(); };
  $('#buyBtn').onclick = () => alert('Здесь можно добавить корзину/оформление заказа.');
  openDialog($('#productDialog'));
}

function renderFavs(){
  const grid = $('#favGrid');
  if(!grid) return;
  grid.innerHTML = '';
  const favs = getFavs();
  const list = products.filter(p => favs.has(p.id));
  if(list.length === 0){
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = 'Пока пусто. Нажми на ♥ на карточке товара.';
    grid.appendChild(p);
    return;
  }
  list.forEach(p => grid.appendChild(cardTemplate(p)));
  // make favorites grid more compact
  grid.querySelectorAll('.cardp').forEach(c => c.style.minHeight = '150px');
  syncFavIcons();
}

function wireDialogs(){
  $('#loginBtn')?.addEventListener('click', () => openDialog($('#loginDialog')));
  $('#favBtn')?.addEventListener('click', () => { renderFavs(); openDialog($('#favDialog')); });

  // close dialog when clicking X already handled by <form method="dialog">
  $('#backHomeBtn')?.addEventListener('click', () => { location.hash = '#home'; closeDialog($('#loginDialog')); });
}

function wireSearch(){
  const input = $('#searchInput');
  if(!input) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    $$('#catalogGrid [data-id]').forEach(card => {
      const name = card.querySelector('.cardp__name')?.textContent?.toLowerCase() || '';
      const ok = name.includes(q);
      card.style.display = ok ? '' : 'none';
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  mountGrids();
  wireFilters();
  wireDialogs();
  wireSearch();

  // default route
  if(!location.hash) location.hash = '#home';
});
