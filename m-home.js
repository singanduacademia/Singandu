// m-home.js (v1) — nouvel accueil : salutation, formation active, À la une, dernières publications, puis la communauté
(function(){
const P=document.querySelector('[data-p="home"]');if(!P)return;
const q=s=>document.querySelector(s);
const nz=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,"'").trim();
const slug=t=>nz(t).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ago=ts=>{if(!ts||!ts.seconds)return'';const d=Math.floor((Date.now()-ts.seconds*1e3)/864e5);return d<=0?'Aujourd’hui':d===1?'Hier':'Il y a '+d+' jours'};
const desc=(a,b)=>((b.cree&&b.cree.seconds)||0)-((a.cree&&a.cree.seconds)||0);
document.head.insertAdjacentHTML('beforeend',`<style>
#wl{display:none!important}
#hm .hmg h2{margin:4px 2px 0;font-size:1.5rem}#hm .hmg p{margin:2px 2px 12px;color:var(--muted)}
#hm .hmh{background:linear-gradient(135deg,#0b2a9a,#2f5be6);color:#fff;border-radius:22px;padding:18px;margin-bottom:14px;box-shadow:0 10px 24px rgba(27,42,138,.35)}
#hm .hmt{display:inline-block;background:#22c55e;color:#fff;border-radius:999px;font-size:.75rem;font-weight:700;padding:3px 10px;margin-bottom:6px}
#hm .hmh h3{margin:2px 0;font-size:1.5rem;color:#fff}#hm .hmh small,#hm .hmh p{opacity:.92;color:#fff;margin:2px 0}
#hm .hmpg{display:flex;align-items:center;gap:12px;margin:12px 0}#hm .hmpg b{font-size:1.8rem}
#hm .hmb{flex:1;height:10px;border-radius:6px;background:rgba(255,255,255,.25);overflow:hidden}#hm .hmb i{display:block;height:100%;background:#38bdf8;border-radius:6px}
#hm .hmr{width:100%;border:0;border-radius:999px;background:#fff;color:#1b2a8a;font-weight:700;padding:13px;font-size:1rem;cursor:pointer}
#hm .hsh{display:flex;align-items:center;justify-content:space-between;margin:16px 2px 8px}#hm .hsh h3{margin:0;font-size:1.05rem}
#hm .hsh a{color:var(--blue);font-weight:600;text-decoration:none;font-size:.9rem;cursor:pointer}
#hm .hmc{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;scrollbar-width:none}#hm .hmc::-webkit-scrollbar{display:none}
#hm .hsl{flex:0 0 100%;scroll-snap-align:start;display:flex;gap:12px;align-items:stretch}
#hm .hsl img,#hm .hsl .ph{width:38%;min-height:120px;object-fit:cover;border-radius:12px;background:linear-gradient(135deg,#2f5be6,#6a1fb0);flex:none}
#hm .hsl div{flex:1;min-width:0}#hm .hsl b{display:block;font-size:1rem;margin-bottom:4px}#hm .hsl p{margin:0 0 8px;color:var(--muted);font-size:.88rem}
#hm .hsl button{border:0;border-radius:999px;background:var(--sky);color:var(--blue);font-weight:700;padding:8px 14px;cursor:pointer}
#hm .hdt{display:flex;justify-content:center;gap:7px;margin:8px 0}#hm .hdt i{width:8px;height:8px;border-radius:50%;background:var(--sky)}#hm .hdt i.on{background:var(--blue)}
#hm .hpg{display:grid;grid-template-columns:1fr 1fr;gap:10px}#hm .hpc{padding:10px;cursor:pointer}
#hm .hpc img,#hm .hpc .ph{width:100%;height:74px;object-fit:cover;border-radius:10px;background:linear-gradient(135deg,#2f5be6,#6a1fb0);display:block;margin-bottom:6px}
#hm .hpc b{display:block;font-size:.92rem}#hm .hpc p{margin:2px 0;color:var(--muted);font-size:.8rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#hm .hpc small{color:var(--muted);font-size:.74rem}#hm .hmk{margin:18px 2px 8px;font-size:1.05rem}
</style>`);
const hm=document.createElement('div');hm.id='hm';
hm.innerHTML='<div class="hmg"><h2 id="hmH">Bonjour 👋</h2><p>Bienvenue dans votre espace d’apprentissage !</p></div><div class="hmh" id="hmF"></div><div id="hmA" hidden></div><div id="hmP" hidden></div><h3 class="hmk">Communauté</h3>';
P.prepend(hm);
// barre du bas : Accueil visible, « Apprendre » devient « Formations »
const bh=q('#bn [data-t="home"]'),bf=q('#bn [data-t="form"]');
if(bh)bh.hidden=false;
if(bf)[...bf.childNodes].forEach(n=>{if(n.nodeType===3&&/Apprendre/.test(n.textContent))n.textContent='Formations'});
const toForm=()=>{const b=q('#bn [data-t="form"]');if(b)b.click()};
function goHome(){if(!bh)return;try{if(typeof show==='function')show('home');else bh.click()}catch(e){bh.click()}setTimeout(()=>{if(!P.classList.contains('on')){document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p===P));P.hidden=false;document.querySelectorAll('#bn button').forEach(b=>b.classList.toggle('on',b===bh))}},60)}
let t0=0;
async function load(u){if(Date.now()-t0<60000)return;t0=Date.now();
const nm=(u.displayName||'').trim().split(/\s+/)[0]||'';q('#hmH').innerHTML='Bonjour'+(nm?', '+esc(nm):'')+' 👋';
// formation active
try{const d=await db.collection('demandes').where('uid','==',u.uid).get();
const v=d.docs.map(x=>x.data()).filter(x=>x.statut==='validée'&&x.type!=='dépannage').sort(desc),f=v[0]&&v[0].formation;
let av={};try{const a=await db.collection('avancement').doc(u.uid).get();if(a.exists)av=a.data()||{}}catch(e){}
const F=q('#hmF');
if(f){const p=Math.max(0,Math.min(100,+av[slug(f)]||0)),l=p>=100?4:Math.min(4,1+Math.floor(p/25));
F.innerHTML=`<span class="hmt">● Formation active</span><h3>${esc(f)}</h3><small>${p>=100?'Formation terminée':'Niveau '+l+' sur 4'}</small><div class="hmpg"><b>${p} %</b><div class="hmb"><i style="width:${p}%"></i></div></div><button class="hmr" type="button">▶ Reprendre ma formation</button>`}
else F.innerHTML='<h3>Choisissez votre formation</h3><p>Découvrez nos formations et inscrivez-vous en quelques gestes.</p><div style="height:10px"></div><button class="hmr" type="button">Voir les formations</button>';
F.querySelector('.hmr').onclick=toForm}catch(e){q('#hmF').hidden=true}
// à la une
try{const s=await db.collection('annonces').where('publie','==',true).limit(10).get();
const L=s.docs.map(d=>d.data()).sort(desc).slice(0,4),A=q('#hmA');
if(L.length){A.hidden=false;A.innerHTML=`<div class="hsh"><h3>📣 À la une</h3><a data-site>Voir tout ›</a></div><div class="card"><div class="hmc">${L.map(a=>`<div class="hsl">${a.image?`<img src="${esc(a.image)}" alt="">`:'<span class="ph"></span>'}<div><b>${esc(a.titre||'')}</b><p>${esc(String(a.texte||'').slice(0,110))}</p><button type="button" data-u="${esc(a.lien||'')}">Lire plus ›</button></div></div>`).join('')}</div></div><div class="hdt">${L.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`;
const sc=A.querySelector('.hmc'),dt=A.querySelectorAll('.hdt i');
sc.addEventListener('scroll',()=>{const i=Math.round(sc.scrollLeft/sc.clientWidth);dt.forEach((d,k)=>d.classList.toggle('on',k===i))},{passive:true});
A.onclick=e=>{const b=e.target.closest('[data-u]'),w=e.target.closest('[data-site]');if(b||w)window.open((b&&b.dataset.u)||'https://singandu.com/','_blank','noopener')}}else A.hidden=true}catch(e){q('#hmA').hidden=true}
// dernières publications
try{const s=await db.collection('posts').orderBy('cree','desc').limit(14).get();
const L=s.docs.map(d=>d.data()).filter(x=>x.type!=='membre'&&x.type!=='story'&&(x.titre||x.texte)).slice(0,4),B=q('#hmP');
if(L.length){B.hidden=false;B.innerHTML=`<div class="hsh"><h3>📰 Dernières publications</h3><a data-feed>Voir plus ›</a></div><div class="hpg">${L.map(p=>`<div class="card hpc" data-feed>${p.image?`<img src="${esc(p.image)}" alt="">`:'<span class="ph"></span>'}<b>${esc(p.titre||'Publication')}</b><p>${esc(String(p.texte||'').slice(0,90))}</p><small>${ago(p.cree)}</small></div>`).join('')}</div>`;
B.onclick=e=>{if(e.target.closest('[data-feed]')){const f=q('#feed');if(f)f.scrollIntoView({behavior:'smooth'})}}}else B.hidden=true}catch(e){q('#hmP').hidden=true}}
let landed=false;
auth.onAuthStateChanged(u=>{if(!u)return;load(u);if(!landed){landed=true;setTimeout(goHome,700)}});
if(bh)bh.addEventListener('click',()=>{if(auth.currentUser)load(auth.currentUser)});
})();
