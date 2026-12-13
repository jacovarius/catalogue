// PDF maker: pick works, choose a layout, download a PDF. Runs entirely in the browser.
(async()=>{
const $=s=>document.querySelector(s);
const{esc,dimTxt}=PUB;
const LS={get(k,d){try{const v=localStorage.getItem('aj.'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('aj.'+k,JSON.stringify(v))}catch{}}};
const RGB={available:[43,122,61],reserved:[227,155,22],sold:[215,38,46],nfs:[141,141,136],exhibition:[138,85,214]};
const STN={en:{available:'Available',reserved:'On hold',sold:'Sold',nfs:'Not for sale',exhibition:'On exhibition','':'Not set'},es:{available:'Disponible',reserved:'Reservada',sold:'Vendida',nfs:'No a la venta',exhibition:'En exhibición','':'Sin definir'}};
const PT={
en:{sel:'Catalogue',prepared:'Prepared for',works:n=>`${n} ${n===1?'work':'works'}`,about:'About the artist',avail:'Availability',por:'Price on request',st:STN.en,title:'Title',year:'Year',medium:'Medium',dims:'Dimensions',price:'Price',ref:'Ref.',rights:'All rights reserved.',coverArt:'Cover artwork:',index:'List of works',shows:'Selected exhibitions',edu:'Education'},
es:{sel:'Catálogo',prepared:'Preparado para',works:n=>`${n} ${n===1?'obra':'obras'}`,about:'Sobre el artista',avail:'Disponibilidad',por:'Precio a consultar',st:STN.es,title:'Título',year:'Año',medium:'Técnica',dims:'Medidas',price:'Precio',ref:'Ref.',rights:'Todos los derechos reservados.',coverArt:'Obra de portada:',index:'Lista de obras',shows:'Exposiciones seleccionadas',edu:'Formación'}};
let PL='en';const t=k=>k==='untitled'?(PL==='es'?'Sin título':'Untitled'):k;
const safeSrc=PUB.src;
let prof={name:'Alvar Jacomet',units:'both',cur:'USD'};
const money=(n,lang)=>PUB.money(n,prof.cur,lang);
const today=()=>{const d=new Date(),p=x=>String(x).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
const bytes=async u=>{try{const r=await fetch(u);return r.ok?new Uint8Array(await r.arrayBuffer()):null}catch{return null}};
let FONT_BYTES=null,LOGO_BYTES=null;const FONTB=()=>FONT_BYTES,LOGOB=()=>LOGO_BYTES;
const LAYS=[['sheet','<svg viewBox="0 0 120 80"><rect x="2" y="2" width="116" height="76" fill="none" stroke="currentColor"/><rect x="10" y="10" width="58" height="58" fill="currentColor" opacity=".35"/><rect x="76" y="14" width="34" height="5" fill="currentColor"/><rect x="76" y="25" width="22" height="3" fill="currentColor" opacity=".6"/><rect x="76" y="32" width="28" height="3" fill="currentColor" opacity=".6"/><rect x="76" y="58" width="20" height="5" fill="currentColor"/></svg>'],
 ['grid','<svg viewBox="0 0 120 80"><rect x="34" y="2" width="52" height="76" fill="none" stroke="currentColor"/><rect x="40" y="8" width="18" height="18" fill="currentColor" opacity=".35"/><rect x="62" y="8" width="18" height="18" fill="currentColor" opacity=".35"/><rect x="40" y="42" width="18" height="18" fill="currentColor" opacity=".35"/><rect x="62" y="42" width="18" height="18" fill="currentColor" opacity=".35"/><rect x="40" y="29" width="14" height="3" fill="currentColor"/><rect x="62" y="29" width="14" height="3" fill="currentColor"/><rect x="40" y="63" width="14" height="3" fill="currentColor"/><rect x="62" y="63" width="14" height="3" fill="currentColor"/></svg>'],
 ['list','<svg viewBox="0 0 120 80"><rect x="2" y="2" width="116" height="76" fill="none" stroke="currentColor"/><rect x="10" y="10" width="100" height="5" fill="currentColor" opacity=".25"/>'+[22,36,50,64].map(y=>`<rect x="10" y="${y}" width="10" height="10" fill="currentColor" opacity=".35"/><rect x="26" y="${y+3}" width="30" height="3" fill="currentColor"/><rect x="62" y="${y+3}" width="26" height="3" fill="currentColor" opacity=".6"/><rect x="94" y="${y+3}" width="16" height="3" fill="currentColor"/>`).join('')+'</svg>']];
const LIB='assets/vendor/pdf-lib.min.js',FK='assets/vendor/fontkit.umd.min.js';let libP=null;
const ld=u=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=rej;document.head.appendChild(s)});
function loadPdf(){if(window.PDFLib&&window.fontkit)return Promise.resolve(window.PDFLib);return libP||(libP=(window.PDFLib?Promise.resolve():ld(LIB)).then(()=>window.fontkit?0:ld(FK).catch(()=>0)).then(()=>{if(!window.PDFLib)throw new Error('pdf-lib');return window.PDFLib}).catch(e=>{libP=null;throw e}))}
const ic={};
function imgData(src,max){src=safeSrc(src);if(!src)return Promise.resolve(null);const k=src+'|'+max;return ic[k]||(ic[k]=new Promise(res=>{const im=new Image();im.onload=()=>{const r=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*r));c.height=Math.max(1,Math.round(im.naturalHeight*r));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
 try{c.toBlob(async bl=>{if(!bl)return res(null);res({b:new Uint8Array(await bl.arrayBuffer()),w:c.width,h:c.height,nw:im.naturalWidth,k})},'image/jpeg',.9)}catch{res(null)}};im.onerror=()=>res(null);im.src=src}))}
const pt=s=>String(s??'').replace(/[‘’‚]/g,"'").replace(/[“”„]/g,'"').replace(/…/g,'...').replace(/[–—]/g,'-').replace(/[  -​ ]/g,' ').replace(/[\x00-\x1F\x7F-\x9F]/g,' ').replace(/[^\x20-\xFF]/g,'');
async function makeDoc(paper,land){const{PDFDocument,StandardFonts,rgb}=await loadPdf(),pdf=await PDFDocument.create();
 const FN={normal:await pdf.embedFont(StandardFonts.Helvetica),bold:await pdf.embedFont(StandardFonts.HelveticaBold)};
 FN.disp=FN.bold;try{const fb=FONTB();if(fb&&window.fontkit){pdf.registerFontkit(window.fontkit);FN.disp=await pdf.embedFont(fb,{subset:false})}}catch(e){console.warn(e)}
 let logo=null;try{const lb=LOGOB();if(lb)logo=await pdf.embedPng(lb)}catch{}
 const z=paper==='a4'?[595.28,841.89]:[612,792],[W,H]=land?[z[1],z[0]]:z,pages=[],emb=new Map();let pg=null;
 const C=c=>rgb(c[0]/255,c[1]/255,c[2]/255);
 const D={W,H,logo,add(){pg=pdf.addPage([W,H]);pages.push(pg)},setPage(i){pg=pages[i]},count:()=>pages.length,
  width:(s,size,st)=>FN[st||'normal'].widthOfTextAtSize(pt(s),size),
  text(s,x,y,size,st,c,align){s=pt(s);if(!s.trim())return;const f=FN[st||'normal'];pg.drawText(s,{x:align==='right'?x-f.widthOfTextAtSize(s,size):align==='center'?x-f.widthOfTextAtSize(s,size)/2:x,y:H-y,size,font:f,color:C(c||[20,20,20])})},
  wrap(s,size,st,w){const f=FN[st||'normal'],out=[];for(const para of String(s??'').split(/\n/)){let line='';for(let word of pt(para).split(/\s+/).filter(Boolean)){
    while(f.widthOfTextAtSize(word,size)>w&&word.length>1){let i=word.length-1;while(i>1&&f.widthOfTextAtSize(word.slice(0,i),size)>w)i--;if(line){out.push(line);line=''}out.push(word.slice(0,i));word=word.slice(i)}
    const tl=line?line+' '+word:word;if(!line||f.widthOfTextAtSize(tl,size)<=w)line=tl;else{out.push(line);line=word}}if(line)out.push(line)}return out},
  async img(d,x,y,bw,bh){if(!d){pg.drawRectangle({x,y:H-y-bh,width:bw,height:bh,color:C([238,238,236])});return{x,y,w:bw,h:bh}}let e=emb.get(d.k);if(!e){e=await pdf.embedJpg(d.b);emb.set(d.k,e)}const r=Math.min(bw/d.w,bh/d.h,Math.max(3.2*d.nw,150)/d.w),w=d.w*r,h=d.h*r;pg.drawImage(e,{x:x+(bw-w)/2,y:H-(y+(bh-h)/2)-h,width:w,height:h});return{x:x+(bw-w)/2,y:y+(bh-h)/2,w,h}},
  spaced(s,x,y,size,st,c,tr,align){s=pt(s);const f=FN[st||'normal'],ch=[...s],tw=ch.reduce((a,k)=>a+f.widthOfTextAtSize(k,size),0)+tr*Math.max(0,ch.length-1);let cx=align==='center'?x-tw/2:align==='right'?x-tw:x;for(const k of ch){if(k!==' ')pg.drawText(k,{x:cx,y:H-y,size,font:f,color:C(c||[20,20,20])});cx+=f.widthOfTextAtSize(k,size)+tr}return tw},
  logoAt(x,y,h){if(!logo)return 0;const w=h*logo.width/logo.height;pg.drawImage(logo,{x,y:H-y-h,width:w,height:h});return w},
  rect(x,y,w,h,c){pg.drawRectangle({x,y:H-y-h,width:w,height:h,color:C(c)})},
  circle(x,y,r,c){pg.drawCircle({x,y:H-y,size:r,color:C(c)})},
  line(x1,y1,x2,y2,c){pg.drawLine({start:{x:x1,y:H-y1},end:{x:x2,y:H-y2},thickness:.6,color:C(c)})},
  async blob(){return new Blob([await pdf.save()],{type:'application/pdf'})}};return D}
function plabel(w,o){const P=PT[o.lang],st=w.st||'',m=+w.pr?money(w.pr,o.lang):'';
 if(st==='sold'||st==='nfs')return o.status?{t:P.st[st],c:RGB[st]}:null;
 if(st==='reserved')return o.status?{t:P.st.reserved+(o.prices&&m?' · '+m:''),c:RGB.reserved}:(o.prices&&m?{t:m}:null);
 if(o.prices)return{t:m||P.por,c:o.status&&st==='exhibition'?RGB.exhibition:null};
 return o.status&&st==='exhibition'?{t:P.st.exhibition,c:RGB.exhibition}:null}
function prog(f,a,b){const p=$('#prog');if(!p)return;p.classList.remove('hide');p.firstElementChild.style.width=Math.round(f*100)+'%';const m=$('#pmsg');if(m&&b)m.textContent=`Building PDF… ${a} of ${b}`}
const safeName=s=>s.replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,150)||'catalogue';
async function buildPdf(o,items,onp){const P=PT[o.lang],D=await makeDoc(o.paper,o.layout!=='grid'),W=D.W,H=D.H,M=44,MU=[110,110,105];
 const T=(s,x,y,size,st,c,al)=>D.text(s,x,y,size,st,c,al),wrap=(s,size,st,w)=>D.wrap(s,size,st,w);
 const one=(s,size,st,w)=>{const l=wrap(s,size,st,w);return l.length>1?l[0].replace(/\s*\S*$/,'')+'...':l[0]||''};
 const lab=(lb,x,y,size)=>{if(!lb)return;let tx=x;if(lb.c){D.circle(x+size*.32,y-size*.34,size*.32,lb.c);tx=x+size*.95}T(lb.t,tx,y,size,'bold')};
 const name=prof.name||'Alvar Jacomet',title=String(o.title||'').trim()||P.sel,to=String(o.to||'').trim(),contact=[prof.email,prof.site,prof.ig,prof.phone].filter(Boolean);
 const dateS=new Intl.DateTimeFormat(o.lang==='es'?'es-AR':'en-US',{month:'long',year:'numeric'}).format(new Date());
 const fit=(s,max,w)=>{const lw=Math.max(...String(s).split(/\s+/).map(x=>D.width(x,1,'disp')),1);return Math.max(16,Math.min(max,w/lw))};
 const hero=o.cover?items.filter(w=>w.img).sort((a,b)=>((b.fav?1e5:0)+(b.iw?Math.max(b.iw,b.ih):1000))-((a.fav?1e5:0)+(a.iw?Math.max(a.iw,a.ih):1000)))[0]:null;
 if(o.cover){D.add();const hd=hero?await imgData(hero.img,1600):null,land=o.layout!=='grid',ml=wrap(o.msg,9,'normal',Math.min(W-2*M,380)).slice(0,4),ih=(land?H*.6:H*.52)-ml.length*13-(ml.length?12:0)-(D.logo?(land?40:30):0);
  let top=M+(land?0:30);if(D.logo){const lh=land?28:32,lw=lh*D.logo.width/D.logo.height;D.logoAt(W/2-lw/2,top-(land?14:0),lh);top+=lh+(land?14:26)}
  await D.img(hd,M,top,W-2*M,ih);let y=top+ih+(land?42:60);
  const tz=Math.min(land?28:30,(W-2*M)/Math.max(1,D.width(title.toUpperCase(),1,'disp')+title.length*.2));
  D.spaced(title.toUpperCase(),W/2,y,tz,'disp',[17,17,17],tz*.2,'center');y+=tz*.55+16;
  D.spaced(name.toUpperCase(),W/2,y,10,'normal',[17,17,17],2.2,'center');y+=20;
  D.spaced([to?P.prepared+' '+to:'',dateS].filter(Boolean).join('  ·  ').toUpperCase(),W/2,y,7,'normal',MU,1.4,'center');
  let my=y+22;for(const l of ml){T(l,W/2,my,9,'normal',[60,60,60],'center');my+=13}}
 const bio=String((o.lang==='es'?(prof.bio_es||prof.bio):(prof.bio||prof.bio_es))||'').trim();
 const credit=(()=>{const cv=hero?[hero.t,hero.med,dimTxt(hero.dim,'in',o.lang)].filter(Boolean).join(', '):'';return `© ${new Date().getFullYear()} ${name}. ${P.rights}${cv?' '+P.coverArt+' '+cv+'.':''}`})();
 if(o.about&&(bio||prof.photo)){D.add();D.spaced(P.about.toUpperCase(),M,M+16,15,'disp',[17,17,17],3);
  const land=W>H,pd=prof.photo?await imgData(prof.photo,1200):null,cw=Math.min(W-2*M,land?560:W-2*M),bl=[];
  for(const para of bio.split(/\n+/)){for(const l of wrap(para,10.5,'normal',cw))bl.push(l);bl.push('')}
  const eh=(prof.edu&&prof.edu.length?26+prof.edu.length*13:0),textH=bl.length*12+eh,ph=Math.max(120,H-(M+44)-textH-(H-(H-M-34))-40),pw=ph*.8;
  const px=(W-pw)/2,py=M+40;
  if(pd)await D.img(pd,px,py,pw,ph);else{D.rect(px,py,pw,ph,[238,238,236]);D.spaced('PHOTO',W/2,py+ph/2+3,7,'normal',[150,150,145],1.6,'center')}
  let y=py+ph+30;for(const l of bl){if(l)T(l,M,y,10.5,'normal',[40,40,40]);y+=l?16:8}
  if(prof.edu&&prof.edu.length){y+=6;D.spaced(P.edu.toUpperCase(),M,y,7,'normal',MU,1.4);y+=15;for(const [yr,tx] of prof.edu){T(yr,M,y,9,'normal',MU);T(one(tx,9,'normal',cw-62),M+62,y,9,'normal',[40,40,40]);y+=13}}
  T(contact.join('     '),M,H-M-20,8.5,'normal',[60,60,60]);
  for(const [i,l] of wrap(credit.toUpperCase(),6,'normal',W-2*M-60).slice(0,2).entries())D.spaced(l,M,H-M-4+i*9,6,'normal',MU,.8)}
 let n=0;const tick=()=>onp&&onp(++n,items.length);
 if(o.layout==='sheet'){for(const w of items){D.add();const d=await imgData(w.img,1600),ar=d?d.h/d.w:1.25;
   const cap=async(x,y,mid)=>{const rows=[[w.t||t('untitled'),13,'disp',[17,17,17]],...[dimTxt(w.dim,prof.units,o.lang),w.med].filter(Boolean).map(v=>[v,9,'normal',[40,40,40]]),...(w.inv?[[w.inv,7.5,'normal',MU]]:[])],lb=plabel(w,o);
    const cw=W-M-x,lines=[];for(const r of rows)for(const l of wrap(r[0],r[1],r[2],cw))lines.push([l,...r.slice(1)]);const hh=lines.reduce((a,l)=>a+l[1]*1.45,0)+(lb?20:0);let yy=mid?y-hh/2:y;
    for(const l of lines){yy+=l[1]*1.2;T(l[0],x,yy,l[1],l[2],l[3]);yy+=l[1]*.25}if(lb){yy+=12;lab(lb,x,yy,9)}};
   if(ar>1.05){const r=await D.img(d,M,M,W*.6-M,H-2*M);await cap(r.x+r.w+30,r.y+r.h/2,true)}
   else{const r=await D.img(d,M+20,M,W-2*M-40,H-2*M-78);await cap(r.x,r.y+r.h+10,false)}tick()}}
 else if(o.layout==='grid'){const gap=26,cw=(W-2*M-gap)/2,rowH=(H-2*M-24-gap)/2,cap=64,s=Math.min(cw,rowH-cap);
  for(let i=0;i<items.length;i++){if(i%4===0)D.add();const w=items[i],x=M+(i%2)*(cw+gap),y=M+Math.floor(i%4/2)*(rowH+gap);await D.img(await imgData(w.img,900),x,y,s,s);let ty=y+s+17;
   T(one(w.t||t('untitled'),12,'disp',s),x,ty,12,'disp');ty+=13;T(one([w.y,w.med].filter(Boolean).join(' · '),8.5,'normal',s),x,ty,8.5,'normal',MU);ty+=11.5;T(one(dimTxt(w.dim,prof.units,o.lang),8.5,'normal',s),x,ty,8.5,'normal',MU);ty+=16;
   lab(plabel(w,o),x,ty,10);tick()}}
 else{const tw=W-2*M,cX=[M,M+64,M+64+tw*.27,M+64+tw*.27+44,M+64+tw*.27+44+tw*.25],cW=[56,tw*.27-12,36,tw*.25-12,tw*.18-10],pX=W-M,rh=62,per=Math.floor((H-2*M-24-28)/rh),showP=o.prices||o.status;let y=M;
  for(let i=0;i<items.length;i++){if(i%per===0){D.add();y=M+12;[P.title,P.year,P.medium,P.dims].forEach((h,j)=>T(h,cX[j+1],y,8.5,'bold',MU));if(showP)T(o.prices?P.price:P.avail,pX,y,8.5,'bold',MU,'right');D.line(M,y+8,W-M,y+8,[200,200,196]);y+=14}
   const w=items[i];await D.img(await imgData(w.img,260),M,y+6,50,50);const ty=y+24;
   wrap(w.t||t('untitled'),10.5,'bold',cW[1]).slice(0,2).forEach((l,j)=>T(l,cX[1],ty+j*13,10.5,'bold'));if(w.inv)T(w.inv,cX[1],ty+26,8,'normal',MU);T(String(w.y||''),cX[2],ty,9.5);
   wrap(w.med,9,'normal',cW[3]).slice(0,3).forEach((l,j)=>T(l,cX[3],ty+j*11.5,9,'normal',[60,60,60]));wrap(dimTxt(w.dim,prof.units,o.lang),9,'normal',cW[4]).slice(0,3).forEach((l,j)=>T(l,cX[4],ty+j*11.5,9,'normal',[60,60,60]));
   const lb=plabel(w,o);if(lb)lab(lb,pX-D.width(lb.t,10,'bold')-(lb.c?10:0),ty,10);
   D.line(M,y+rh,W-M,y+rh,[228,228,224]);y+=rh;tick()}}
 const avail=items.filter(w=>!['sold','nfs'].includes(w.st||''));
 if(o.index&&avail.length){const rh=30,cX=M,dX=M+(W-2*M)*(W>H?.34:.3),pX=W-M;let y=0;
  const head=()=>{D.add();D.spaced(P.index.toUpperCase(),M,M+16,15,'disp',[17,17,17],3);y=M+52;D.line(M,y,W-M,y,[200,200,196]);y+=4};head();
  for(const w of avail){if(y+rh>H-M-20)head();const ty=y+18;
   T(one(w.t||t('untitled'),10,'bold',dX-cX-14),cX,ty,10,'bold');
   T(one([w.y,w.med,dimTxt(w.dim,prof.units,o.lang)].filter(Boolean).join('  ·  '),8.5,'normal',pX-dX-96),dX,ty,8.5,'normal',[70,70,70]);
   const m=+w.pr?money(w.pr,o.lang):'',pt2=w.st==='reserved'?P.st.reserved:(o.prices&&m?m:P.por);T(pt2,pX,ty,9.5,w.st==='reserved'?'normal':'bold',w.st==='reserved'?RGB.reserved:null,'right');
   y+=rh;D.line(M,y,W-M,y,[228,228,224])}}
 const N=D.count();if(o.layout!=='list'){for(let i=o.cover?1:0;i<N;i++){D.setPage(i);T(String(i+1),W-M,H-22,7.5,'normal',MU,'right')}}
 else for(let i=0;i<N;i++){if(o.cover&&i<1)continue;D.setPage(i);D.logoAt(M,H-30,14);T([name,prof.site,prof.email].filter(Boolean).join('   ·   '),M+(D.logo?20:0),H-20,8,'normal',MU);T(`${i+1} / ${N}`,W-M,H-20,8,'normal',MU,'right')}
 return{blob:await D.blob(),fn:safeName(`${name} - ${title}${to?' - '+to:''} - ${today()}`)+'.pdf'}}
// ---------- page ----------
const KST=['available','reserved','sold','nfs','exhibition'];
let W=[],sel=new Set(LS.get('pdfsel',[])),F={q:'',s:'',st:''};
let PO=Object.assign({layout:'sheet',paper:'letter',lang:'en',cover:true,prices:true,status:true,about:true,index:true},LS.get('pdfopt',{}),{to:'',msg:'',title:''});
const saveSel=()=>LS.set('pdfsel',[...sel]),saveOpt=()=>{const{to,msg,title,...r}=PO;LS.set('pdfopt',r)};
const shown=()=>{const q=F.q.trim().toLowerCase();return W.filter(w=>(!F.s||w.ser===F.s)&&(!F.st||(F.st==='-'?!w.st:w.st===F.st))&&(!q||[w.t,w.inv,w.ser,w.med,String(w.y)].join(' ').toLowerCase().includes(q)))};
const picked=()=>W.filter(w=>sel.has(w.id));
function renderList(){const s=shown();
 $('#cnt').textContent=`${s.length} shown · ${sel.size} selected`;
 $('#list').innerHTML=s.length?s.map(w=>`<label class="pr-row${sel.has(w.id)?' on':''}"><input type="checkbox" data-id="${esc(w.id)}"${sel.has(w.id)?' checked':''}><span class="pr-th">${safeSrc(w.img)?`<img src="${esc(w.img)}" alt="" loading="lazy">`:''}</span><span class="pr-tx"><b>${esc(w.t)}</b><span>${esc([w.y,w.ser,w.inv].filter(Boolean).join(' · '))}</span></span><span class="pr-st">${w.st?`<span class="dot" style="background:${PUB.COL[w.st]}"></span>${esc(STN.en[w.st])}`:''}</span></label>`).join(''):'<p class="pr-empty">No works match.</p>';
 renderOpts()}
function renderOpts(){const it=picked(),seg=(k,vals)=>`<div class="seg">${vals.map(([v,l])=>`<button type="button" data-seg="${k}" data-v="${v}" aria-pressed="${PO[k]===v}">${l}</button>`).join('')}</div>`;
 const noPr=PO.prices?it.filter(w=>!+w.pr&&(!w.st||w.st==='available'||w.st==='exhibition')).length:0;
 $('#opts').innerHTML=`<h2>${it.length?`${it.length} ${it.length===1?'work':'works'} in the PDF`:'Tick the works you want'}</h2>
 <div class="fld"><span class="lbl">Layout</span><div class="lays">${LAYS.map(([k,s])=>`<button type="button" class="lay" data-lay="${k}" aria-pressed="${PO.layout===k}">${s}<span>${{sheet:'One per page',grid:'Grid 2 × 2',list:'Price list'}[k]}</span></button>`).join('')}</div></div>
 <div class="fld two"><div><span class="lbl">Paper</span>${seg('paper',[['letter','Letter'],['a4','A4']])}</div><div><span class="lbl">Language</span>${seg('lang',[['en','English'],['es','Español']])}</div></div>
 <div class="fld"><label class="lbl" for="o_to">Prepared for (optional)</label><input id="o_to" data-o="to" value="${esc(PO.to)}" placeholder="e.g. Jane Smith, Gallery X"></div>
 <div class="fld"><label class="lbl" for="o_title">Cover title</label><input id="o_title" data-o="title" value="${esc(PO.title)}" placeholder="${esc(PT[PO.lang].sel)}"></div>
 <div class="fld"><label class="lbl" for="o_msg">Cover message (optional)</label><textarea id="o_msg" data-o="msg" rows="3">${esc(PO.msg)}</textarea></div>
 <div class="tgs">${[['cover','Cover page'],['prices','Show prices'],['status','Show status (sold, on hold)'],['about','"About the artist" page'],['index','List of works at the end (available pieces)']].map(([k,l])=>`<label><input type="checkbox" data-ck="${k}"${PO[k]?' checked':''}> ${l}</label>`).join('')}</div>
 ${noPr?`<p class="warn">${noPr} of these ${noPr===1?'has':'have'} no price in the sheet, so ${noPr===1?'it':'they'} will say "Price on request".</p>`:''}
 <div class="prog hide" id="prog"><i></i></div><p id="pmsg" aria-live="polite"></p>
 <button type="button" class="btn pri big" id="go"${it.length?'':' disabled'}>Download PDF</button>`}
document.addEventListener('change',e=>{const x=e.target;
 if(x.dataset.id){x.checked?sel.add(x.dataset.id):sel.delete(x.dataset.id);x.closest('.pr-row').classList.toggle('on',x.checked);saveSel();$('#cnt').textContent=`${shown().length} shown · ${sel.size} selected`;renderOpts();return}
 if(x.dataset.ck){PO[x.dataset.ck]=x.checked;saveOpt();renderOpts();return}
 if(x.id==='fS'){F.s=x.value;renderList()}if(x.id==='fSt'){F.st=x.value;renderList()}});
document.addEventListener('input',e=>{const x=e.target;if(x.dataset.o)PO[x.dataset.o]=x.value;if(x.id==='fQ'){F.q=x.value;renderList()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.lay){PO.layout=b.dataset.lay;saveOpt();renderOpts()}
 else if(b.dataset.seg){PO[b.dataset.seg]=b.dataset.v;saveOpt();renderOpts()}
 else if(b.id==='all'){for(const w of shown())sel.add(w.id);saveSel();renderList()}
 else if(b.id==='none'){sel.clear();saveSel();renderList()}
 else if(b.id==='go')go()});
async function go(){const items=picked(),btn=$('#go'),pm=m=>{$('#pmsg').textContent=m};if(!items.length)return;btn.disabled=true;PL=PO.lang;prog(0,0,items.length);
 try{if(!FONT_BYTES)FONT_BYTES=await bytes('assets/paralucent.otf');if(!LOGO_BYTES)LOGO_BYTES=await bytes('assets/logo.png');
  const{blob,fn}=await buildPdf({...PO},items,(a,b)=>prog(a/b,a,b));
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
  pm('Done. Your PDF is in your Downloads folder.')}
 catch(err){console.error(err);pm(location.protocol==='file:'?'Could not build the PDF from a file on your computer. Open the online address instead.':'Could not build the PDF. Check your internet connection and try again.')}
 finally{btn.disabled=false;$('#prog').classList.add('hide')}}
const d=await CAT.load();prof={...prof,...d.prof};
W=d.works.slice().sort((a,b)=>(+b.y||0)-(+a.y||0)||String(a.inv).localeCompare(String(b.inv)));
const ids=new Set(W.map(w=>w.id));sel=new Set([...sel].filter(i=>ids.has(i)));
const sers=[...new Set(W.map(w=>w.ser).filter(Boolean))].sort();
$('#fS').innerHTML='<option value="">All series</option>'+sers.map(s=>`<option>${esc(s)}</option>`).join('');
$('#fSt').innerHTML='<option value="">Any status</option>'+KST.map(k=>`<option value="${k}">${STN.en[k]}</option>`).join('')+'<option value="-">No status yet</option>';
$('#src').textContent=d.source==='sheet'?'Live from your Google Sheet':'Using the saved copy (the Google Sheet link is not set up yet)';
renderList();loadPdf().catch(()=>{});
})();
