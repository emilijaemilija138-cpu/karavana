
/* MENU (grouped) */
async function loadMenu(){
  const res = await fetch('data/menu.json');
  const items = await res.json();
  const tabs = document.getElementById('catTabs');
  const cont = document.getElementById('menuContainer');

  const groups = {};
  items.forEach(i=>{ (groups[i.cat]??=([])).push(i); });

  const cats = Object.keys(groups);
  cats.forEach((c,idx)=>{
    const b=document.createElement('button');
    b.className='tab'+(idx===0?' active':'');
    b.textContent=c;
    b.addEventListener('click',()=>{
      document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
      b.classList.add('active');
      document.getElementById('sec-'+c.replace(/\W+/g,'_')).scrollIntoView({behavior:'smooth', block:'start'});
    });
    tabs.appendChild(b);
  });

  cont.innerHTML='';
  cats.forEach(c=>{
    const sec=document.createElement('section');
    sec.className='menu-section';
    sec.id='sec-'+c.replace(/\W+/g,'_');
    const card=document.createElement('div'); card.className='menu-card';
    card.innerHTML = `<h3>${c}</h3>` + groups[c].map(i=>`
      <div class="menu-item">
        <div class="title-row">
          <div class="name">${i.title}</div>
          <div class="dots"></div>
          <div class="price">${i.price??''}</div>
        </div>
        ${i.desc?`<div class="desc">${i.desc}</div>`:''}
        ${i.note?`<div class="note">${i.note}</div>`:''}
      </div>
    `).join('');
    sec.appendChild(card);
    cont.appendChild(sec);
  });
}

/* REVIEWS (clean UI) */
const STORAGE_KEY = 'ks_reviews_v2';
function loadReviews(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); }catch(e){ return []; } }
function saveReviews(list){ localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
function seedDemoIfEmpty(){
  const list = loadReviews();
  if(list.length) return;
  const demo = [
    {name:'Darius', stars:5, text:'Plovas tobulas, šašlykai sultingi – tikra Uzbekija Kaune.', ts: Date.now()-86400000*6, demo:true},
    {name:'Eglė', stars:5, text:'Atmosfera jauki, manty minkšti ir kvapnūs.', ts: Date.now()-86400000*5, demo:true},
    {name:'Aidas', stars:4, text:'Labai skanu, ypač samsa. Grįšim.', ts: Date.now()-86400000*3, demo:true},
  ];
  saveReviews(demo);
}
function starRow(n){ let s=''; for(let i=1;i<=5;i++){ s += `<span class="star">${i<=n?'★':'☆'}</span>`; } return `<div class="stars">${s}</div>`; }
function calcStats(list){ const counts = {1:0,2:0,3:0,4:0,5:0}; list.forEach(r=>{ counts[r.stars] = (counts[r.stars]||0)+1; }); const total = list.length || 1; const avg = list.reduce((a,b)=>a+b.stars,0)/total; return {avg, counts, total}; }
function renderReviews(){
  const box = document.getElementById('revList');
  const list = loadReviews().sort((a,b)=>b.ts-a.ts);
  const {avg,counts,total} = calcStats(list);
  document.getElementById('avgScore').textContent = (Math.round(avg*10)/10).toFixed(1);
  document.getElementById('count').textContent = total;
  document.getElementById('avgStars').innerHTML = starRow(Math.round(avg));
  for(let i=1;i<=5;i++){ const pct = total ? Math.round((counts[i]/total)*100) : 0; document.getElementById('bar'+i).style.width = pct+'%'; }
  box.innerHTML = list.map(r=>`
    <div class="review">
      <div class="name">${r.name}</div>
      ${starRow(r.stars)}
      <div>${r.text}</div>
      <div class="muted">${new Date(r.ts).toLocaleDateString()}</div>
    </div>`).join('') || '<p class="muted">Dar nėra atsiliepimų.</p>';
}
function setupReviewForm(){
  document.getElementById('saveRev').addEventListener('click', ()=>{
    const name = document.getElementById('revName').value.trim() || 'Svečas';
    const stars = parseInt(document.getElementById('revStars').value,10);
    const text = document.getElementById('revText').value.trim();
    if(!text) return alert('Įrašykite komentarą.');
    const list = loadReviews(); list.push({name, stars, text, ts: Date.now(), demo:false}); saveReviews(list);
    document.getElementById('revText').value=''; renderReviews();
  });
}

document.addEventListener('DOMContentLoaded',()=>{
  loadMenu(); seedDemoIfEmpty(); setupReviewForm(); renderReviews();
});
