// Loads the catalogue: first from the published Google Sheet, then from the saved copy (data.js).
window.CAT=(()=>{
const C=window.CATALOGUE_CONFIG||{};
const ST={available:'available','on hold':'reserved',reserved:'reserved',hold:'reserved',sold:'sold','not for sale':'nfs',nfs:'nfs','on exhibition':'exhibition',exhibition:'exhibition',
 disponible:'available',reservada:'reserved',vendida:'sold','no a la venta':'nfs','en exhibición':'exhibition'};
const KI={original:'original','limited edition':'edition',edition:'edition',print:'print','edición limitada':'edition',copia:'print'};
function parseCSV(txt){txt=String(txt).replace(/^﻿/,'');const rows=[];let row=[],f='',q=false;
 for(let i=0;i<txt.length;i++){const c=txt[i];
  if(q){if(c==='"'){if(txt[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&txt[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}
 if(f!==''||row.length){row.push(f);rows.push(row)}return rows}
const num=v=>{v=String(v??'').replace(/[^\d.,-]/g,'');if(!v)return null;v=v.replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.');const n=+v;return isFinite(n)?n:null};
const H={reference:'inv',title:'t',year:'y',series:'ser',medium:'med',dimensions:'dim',support:'sup',type:'kind','units in stock':'qty',status:'st','price (usd)':'pr',price:'pr',photo:'photo','photo file':'photo','show on public':'show'};
function fromRows(rows){const head=(rows[0]||[]).map(h=>H[String(h).trim().toLowerCase()]||'');const out=[];
 rows.slice(1).forEach((r,i)=>{const w={};head.forEach((k,j)=>{if(k)w[k]=String(r[j]??'').trim()});if(!w.t||/^(no|false|0)$/i.test(w.show||''))return;
  const kind=KI[(w.kind||'').toLowerCase()]||'original',y=num(w.y);
  out.push({id:w.inv||('row'+(i+2)),inv:w.inv||'',t:w.t,y:y?Math.round(y):'',ser:w.ser||'',med:w.med||'',dim:w.dim||'',sup:w.sup||'',kind,
   qty:kind==='original'?null:num(w.qty),st:ST[(w.st||'').toLowerCase()]||'',pr:num(w.pr),pub:true,o:i,img:imgFor(w)})});return out}
function imgFor(w){const f=(C.imagesFolder||'images/');if(w.photo){return /^https:\/\//.test(w.photo)?w.photo:f+w.photo}return w.inv?f+encodeURIComponent(w.inv)+'.jpg':''}
function base(){const s=C.series||{};return{prof:C.profile||{},series:Object.entries(s).map(([name,v])=>({name,desc:v.desc||'',desc_es:v.desc_es||''}))}}
async function load(){let works=null,source='snapshot';
 if(C.sheetCsvUrl&&/^https:\/\//.test(C.sheetCsvUrl)){try{const r=await fetch(C.sheetCsvUrl,{cache:'no-store'});if(!r.ok)throw new Error(r.status);const w=fromRows(parseCSV(await r.text()));if(w.length){works=w;source='sheet'}}catch(e){console.warn('Sheet not reachable, using the saved copy.',e)}}
 if(!works)works=fromRows(window.CATALOGUE_SNAPSHOT||[]);
 return{...base(),works,source}}
// hide photos that are missing instead of showing a broken image
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'){t.style.visibility='hidden'}},true);
return{load,parseCSV,fromRows}})();
