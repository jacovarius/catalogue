window.PUB=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COL={available:'#2b7a3d',reserved:'#e39b16',sold:'#d7262e',nfs:'#8d8d88',exhibition:'#8a55d6',out:'#d7262e'};
const src=s=>{s=String(s||'');return /^(\/_blob\/|data:image\/|https:\/\/|blob:|images\/)/.test(s)?s:''};
function pdim(d){d=String(d||'');const n=d.match(/\d+(?:[.,]\d+)?/g),multi=d.includes('/');if(!n||n.length<2)return{raw:d,multi};return{w:+n[0].replace(',','.'),h:+n[1].replace(',','.'),cm:/cm/i.test(d),each:/\b(ea|each|c\/u|cada)\b/i.test(d),multi,raw:d}}
function dimTxt(dim,units,lang){const p=pdim(dim);if(!p.w||p.multi)return p.raw||'';const f=x=>String(Math.round(x*10)/10),i=p.cm?[p.w/2.54,p.h/2.54]:[p.w,p.h],c=p.cm?[p.w,p.h]:[p.w*2.54,p.h*2.54];
 const a=`${f(i[0])} × ${f(i[1])} in`,b=`${Math.round(c[0])} × ${Math.round(c[1])} cm`,e=p.each?(lang==='es'?' c/u':' each'):'';return (units==='in'?a:units==='cm'?b:`${a} (${b})`)+e}
const money=(n,cur,lang)=>{try{return new Intl.NumberFormat(lang==='es'?'es-AR':'en-US',{style:'currency',currency:cur||'USD',maximumFractionDigits:0}).format(+n)}catch{return (cur||'')+' '+n}};
const soldOut=w=>w.kind&&w.kind!=='original'&&w.qty!=null&&w.qty!==''&&+w.qty<=0;
const TX={
en:{all:'All works',avail:'Available only',st:{available:'Available',reserved:'On hold',sold:'Sold',nfs:'Not for sale',exhibition:'On exhibition',out:'Sold out'},por:'Price on request',ask:'Ask about this work',close:'Close',prev:'Previous',next:'Next',about:'About the artist',works:n=>`${n} ${n===1?'work':'works'}`,opts:'Options',copy:'Copy message',copied:'Copied. Paste it into an email or DM.',copyFail:'Select the message above and copy it.',
 msg:w=>`Hello Alvar, I'm interested in "${w.t}" (${w.y||''})${w.inv?', ref. '+w.inv:''}. Could you tell me more about it?`,write:'Send this message to',email:'Email',ig:'Instagram',empty:'No works to show here yet.',year:'Year',medium:'Medium',size:'Size',series:'Series',ref:'Reference',ed:'Edition',kind:{original:'Original',edition:'Limited edition',print:'Print'},inst:n=>`${n} left`,more:'More works',lang:'Español'},
es:{all:'Todas las obras',avail:'Solo disponibles',st:{available:'Disponible',reserved:'Reservada',sold:'Vendida',nfs:'No a la venta',exhibition:'En exhibición',out:'Agotada'},por:'Precio a consultar',ask:'Consultar por esta obra',close:'Cerrar',prev:'Anterior',next:'Siguiente',about:'Sobre el artista',works:n=>`${n} ${n===1?'obra':'obras'}`,opts:'Opciones',copy:'Copiar mensaje',copied:'Copiado. Pegalo en un mail o mensaje.',copyFail:'Seleccioná el mensaje de arriba y copialo.',
 msg:w=>`Hola Alvar, me interesa "${w.t}" (${w.y||''})${w.inv?', ref. '+w.inv:''}. ¿Me contás más?`,write:'Mandá este mensaje a',email:'Email',ig:'Instagram',empty:'Todavía no hay obras para mostrar acá.',year:'Año',medium:'Técnica',size:'Medidas',series:'Serie',ref:'Referencia',ed:'Edición',kind:{original:'Original',edition:'Edición limitada',print:'Copia'},inst:n=>`Quedan ${n}`,more:'Otras obras',lang:'English'}};
const stOf=w=>soldOut(w)?'out':(w.st||'');
function label(w,P,T,lang){const st=stOf(w);if(st==='sold'||st==='nfs'||st==='out')return{t:T.st[st],c:COL[st]};
 const pr=P.prices!==false&&+w.pr?money(w.pr,P.cur,lang):'';if(st==='reserved')return{t:T.st.reserved+(pr?' · '+pr:''),c:COL.reserved};
 return{t:pr||T.por,c:st==='exhibition'?COL.exhibition:st==='available'?COL.available:null}}
const lab=l=>`${l.c?`<span class="dot" style="background:${l.c}"></span>`:''}${esc(l.t)}`;
function mount(root,o={}){
 let D={works:[],prof:{},series:[]},L=o.lang==='es'?'es':'en',S='',AV=false,open=null,cache=[];
 const T=()=>TX[L];
 const list=()=>{const P=D.prof;let w=D.works.filter(x=>!x.del&&x.pub!==false&&(P.showSold!==false||!['sold'].includes(x.st)));if(AV)w=w.filter(x=>stOf(x)==='available'||stOf(x)==='exhibition'&&+x.pr);return w};
 const order=a=>a.sort((x,y)=>(y.fav?1:0)-(x.fav?1:0)||(+y.y||0)-(+x.y||0)||(x.o||0)-(y.o||0));
 function groups(ws){const defs=D.series||[],by=new Map();for(const d of defs)by.set(d.name,{...d,w:[]});for(const w of ws){const k=w.ser||'';if(!by.has(k))by.set(k,{name:k,desc:'',w:[]});by.get(k).w.push(w)}
  return [...by.values()].filter(g=>g.w.length).map(g=>(order(g.w),g)).sort((a,b)=>(a.name?0:1)-(b.name?0:1)||Math.max(...b.w.map(w=>+w.y||0))-Math.max(...a.w.map(w=>+w.y||0)))}
 function card(w){const P=D.prof,T_=T(),s=src(w.img);return `<button class="pb-card" data-pw="${esc(w.id)}"><div class="pb-ph">${s?`<img src="${esc(s)}" alt="${esc(w.t)}" loading="lazy">`:''}</div><h3 class="pb-t">${esc(w.t)}</h3><p class="pb-m">${esc([w.y,dimTxt(w.dim,'in',L)].filter(Boolean).join(' · '))}</p><p class="pb-p">${lab(label(w,P,T_,L))}</p></button>`}
 function render(){const P=D.prof,T_=T(),ws=list(),gs=groups(ws),all=D.works.filter(x=>!x.del&&x.pub!==false),ys=all.map(w=>+w.y).filter(Boolean);
  const shown=S?gs.filter(g=>g.name===S):gs;cache=shown.flatMap(g=>g.w);
  const bio=String((L==='es'?(P.bio_es||P.bio):(P.bio||P.bio_es))||'').trim();
  const ct=[P.email?`<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`:'',P.ig?`<a href="https://instagram.com/${esc(String(P.ig).replace(/^@/,''))}">${esc(P.ig)}</a>`:'',P.site?`<a href="https://${esc(String(P.site).replace(/^https?:\/\//,''))}">${esc(P.site)}</a>`:''].filter(Boolean).join('');
  root.innerHTML=`<header class="pb-top"><span class="logo" role="img" aria-label="${esc(P.name||'Alvar Jacomet')} logo"></span><div><h1 class="pb-nm">${esc(P.name||'Alvar Jacomet')}</h1><p class="pb-sub">${esc(T_.works(all.length))}${ys.length?` · ${Math.min(...ys)}–${Math.max(...ys)}`:''}</p></div><div class="pb-tr">${o.extra||''}<button class="btn" data-plang>${T_.lang}</button></div></header>
  <nav class="pb-nav" aria-label="${esc(T_.series)}"><button data-ps="" aria-pressed="${!S}">${esc(T_.all)}</button>${groups(list()).filter(g=>g.name).map(g=>`<button data-ps="${esc(g.name)}" aria-pressed="${S===g.name}">${esc(g.name)}</button>`).join('')}<label><input type="checkbox" data-pav${AV?' checked':''}> ${esc(T_.avail)}</label></nav>
  <main class="pb-main">${!S&&gs.filter(g=>g.name).length>1?`<div class="pb-idx">${gs.filter(g=>g.name).map(g=>{const c=g.w.find(w=>src(w.img)),ys2=g.w.map(w=>+w.y).filter(Boolean),yr=ys2.length?Math.max(...ys2):"";return `<button class="pb-ix" data-ps="${esc(g.name)}"><span class="pb-ph">${c?`<img src="${esc(src(c.img))}" alt="" loading="lazy">`:""}</span><span class="pb-ixt"><b>${esc(g.name)}</b><span>${esc(yr)} · ${esc(T_.works(g.w.length))}</span></span></button>`}).join("")}</div>`:""}${shown.length?shown.map(g=>`<section class="pb-sec"><h2>${esc(g.name||T_.more)}</h2>${g.desc?`<p>${esc(L==='es'&&g.desc_es?g.desc_es:g.desc)}</p>`:''}<div class="pb-grid">${g.w.map(card).join('')}</div></section>`).join(''):`<p class="pb-empty">${esc(o.loading||T_.empty)}</p>`}</main>
  ${bio||ct?`<footer class="pb-about"><span class="logo" role="img" aria-label=""></span><div><h2>${esc(T_.about)}</h2>${bio.split(/\n+/).map(p=>`<p>${esc(p)}</p>`).join('')}<div class="pb-ct">${ct}</div></div></footer>`:''}
  <div class="pb-dlg hide" role="dialog" aria-modal="true" id="pbDlg"></div>`;
  if(open)det(open)}
 function det(id){const w=cache.find(x=>x.id===id)||D.works.find(x=>x.id===id);const dl=root.querySelector('#pbDlg');if(!w){dl.classList.add('hide');open=null;return}open=id;
  const P=D.prof,T_=T(),i=cache.findIndex(x=>x.id===id),s=src(w.img),l=label(w,P,T_,L),st=stOf(w),canAsk=!['sold','nfs','out'].includes(st)||true;
  const rows=[[T_.year,w.y],[T_.medium,w.med],[T_.size,dimTxt(w.dim,P.units||'both',L)],[T_.series,w.ser],[T_.ed,w.kind&&w.kind!=='original'?T_.kind[w.kind]+(w.ed?' · '+w.ed:'')+(+w.qty>0?' · '+T_.inst(+w.qty):''):''],[T_.ref,w.inv]].filter(r=>r[1]);
  const ops=(w.opts||[]).filter(x=>x&&x.n);
  dl.innerHTML=`<div class="pb-big">${s?`<img src="${esc(s)}" alt="${esc(w.t)}">`:''}</div><div class="pb-inf"><div class="pb-bar"><button class="btn" data-pn="-1"${i<=0?' disabled':''}>← ${T_.prev}</button><button class="btn" data-pn="1"${i<0||i>=cache.length-1?' disabled':''}>${T_.next} →</button><button class="btn pri" data-pclose>${T_.close}</button></div>
  <h2>${esc(w.t)}</h2><dl>${rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><p class="pb-pr">${lab(l)}</p>
  ${ops.length?`<h3 style="margin:10px 0 2px;font-size:15px">${T_.opts}</h3><ul class="pb-op">${ops.map(x=>`<li class="${x.on===false?'off':''}"><span>${esc(x.n)}</span><b>${P.prices!==false&&+x.pr?esc(money(x.pr,P.cur,L)):''}</b></li>`).join('')}</ul>`:''}
  ${w.desc?`<p style="margin:8px 0;max-width:60ch">${esc(w.desc)}</p>`:''}
  ${canAsk&&(P.email||P.ig)?`<div class="pb-ask"><p><b>${T_.ask}</b></p><textarea readonly id="pbMsg">${esc(T_.msg(w))}</textarea><div class="pb-acts"><button class="btn pri" data-pcopy>${T_.copy}</button></div><p style="margin:10px 0 0">${T_.write} ${P.email?`<a href="mailto:${esc(P.email)}?subject=${encodeURIComponent(w.t)}&body=${encodeURIComponent(T_.msg(w))}">${esc(P.email)}</a>`:''}${P.email&&P.ig?' · ':''}${P.ig?`<a href="https://instagram.com/${esc(String(P.ig).replace(/^@/,''))}">${esc(P.ig)}</a>`:''}</p><p id="pbCm" aria-live="polite" style="margin:6px 0 0;color:var(--mu)"></p></div>`:''}</div>`;
  dl.classList.remove('hide');dl.scrollTop=0;document.body.style.overflow='hidden'}
 function close(){open=null;const dl=root.querySelector('#pbDlg');dl.classList.add('hide');dl.innerHTML='';document.body.style.overflow=''}
 root.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pw){det(b.dataset.pw);return}
  if(b.dataset.ps!=null){S=b.dataset.ps;render();root.querySelector('.pb-nav')?.scrollIntoView({block:'start'});return}
  if(b.matches('[data-plang]')){L=L==='es'?'en':'es';o.onLang&&o.onLang(L);render();return}
  if(b.matches('[data-pclose]')){const id=open;close();root.querySelector(`[data-pw="${CSS.escape(id)}"]`)?.focus();return}
  if(b.dataset.pn){const i=cache.findIndex(x=>x.id===open)+ +b.dataset.pn;if(cache[i])det(cache[i].id);return}
  if(b.matches('[data-pcopy]')){const m=root.querySelector('#pbMsg'),c=root.querySelector('#pbCm');try{await navigator.clipboard.writeText(m.value);c.textContent=T().copied}catch{m.focus();m.select();c.textContent=T().copyFail}}});
 root.addEventListener('change',e=>{if(e.target.matches('[data-pav]')){AV=e.target.checked;render()}});
 document.addEventListener('keydown',e=>{if(!open||root.offsetParent===null&&root!==document.body&&getComputedStyle(root).display==='none')return;if(e.key==='Escape')close();if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const b=root.querySelector(`[data-pn="${e.key==='ArrowLeft'?-1:1}"]`);if(b&&!b.disabled)b.click()}});
 render();
 return{update(d,opt){D={...D,...d};if(opt)Object.assign(o,opt);render()},lang(l){L=l;render()},close};
}
return{mount,esc,pdim,dimTxt,money,COL,soldOut,src};
})();
