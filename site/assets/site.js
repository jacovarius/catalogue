// Alvar Jacomet · website. Renders every page from the Google Sheet (via ../assets/load.js) and site-config.js.
(() => {
const S = window.SITE || {}, C = window.CATALOGUE_CONFIG || {}, P = C.profile || {};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const IMG = '../' + (C.imagesFolder || 'images/');
const img = w => w && w.img ? (/^https:/.test(w.img) ? w.img : '../' + w.img) : '';
const page = document.body.dataset.page;
const email = (P.email || '').toLowerCase();
const mail = (subject, body) => `mailto:${email}?subject=${encodeURIComponent(subject)}${body ? '&body=' + encodeURIComponent(body) : ''}`;
const igHandle = (P.ig || '').replace(/^@/, '');
const NAV = [['work.html', 'Work', ['work', 'series']], ['look-closer.html', 'Look closer', ['closer']], ['collect.html', 'Collect', ['collect']], ['about.html', 'About', ['about']], ['contact.html', 'Contact', ['contact']]];

// ---------- shell ----------
function header() {
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="top">
    <a class="brand" href="index.html" aria-label="${esc(P.name)}, home"><span class="logo" aria-hidden="true"></span><span class="disp">${esc(P.name || 'Alvar Jacomet')}</span></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main">${NAV.map(([h, l, p]) => `<a href="${h}"${p.includes(page) ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
  </header>`;
}
function footer() {
  const nl = S.newsletter || {};
  return `<footer class="foot">
    ${nl.mailchimpAction ? `<section class="nl" aria-labelledby="nl-h"><div><h2 id="nl-h" class="disp">${esc(nl.title)}</h2><p>${esc(nl.text)}</p></div>${nlForm('f')}</section>` : ''}
    <div class="foot-row">
      <span class="logo" aria-hidden="true"></span>
      <div><b class="disp">${esc(P.name)}</b><br>San Francisco, California</div>
      <div class="foot-links"><a href="${mail('Hello')}">${esc(email)}</a>${igHandle ? `<a href="https://www.instagram.com/${esc(igHandle)}/" rel="noopener">Instagram</a>` : ''}</div>
      <small>© ${new Date().getFullYear()} ${esc(P.name)}</small>
    </div>
  </footer>`;
}
function nlForm(id) {
  const a = (S.newsletter || {}).mailchimpAction;
  return `<form class="nl-form" action="${esc(a)}" method="post" target="_blank" rel="noopener">
    <label for="nl-${id}" class="sr">Email address</label>
    <input id="nl-${id}" type="email" name="EMAIL" required placeholder="Your email" autocomplete="email">
    <div aria-hidden="true" style="position:absolute;left:-5000px"><input type="text" name="b_hp_${id}" tabindex="-1" value=""></div>
    <button class="btn pri" type="submit">Sign up</button>
  </form>`;
}
function popup() {
  const nl = S.newsletter || {};
  if (!nl.mailchimpAction || !nl.popup) return;
  try { if (localStorage.getItem('aj.nl')) return; } catch {}
  setTimeout(() => {
    const d = document.createElement('dialog'); d.className = 'nl-pop';
    d.innerHTML = `<button class="x" aria-label="Close">×</button><span class="logo" aria-hidden="true"></span><h2 class="disp">${esc(nl.title)}</h2><p>${esc(nl.text)}</p>${nlForm('p')}`;
    document.body.append(d);
    const done = () => { try { localStorage.setItem('aj.nl', '1'); } catch {} d.close(); d.remove(); };
    d.querySelector('.x').onclick = done; d.addEventListener('cancel', done); d.querySelector('form').addEventListener('submit', () => setTimeout(done, 300));
    d.addEventListener('click', e => { if (e.target === d) done(); });
    d.showModal();
  }, (nl.popupAfterSeconds || 25) * 1000);
}

// ---------- data helpers ----------
let DATA = { works: [], series: [] };
const byRef = r => DATA.works.find(w => w.inv === r);
const available = w => !w.st || w.st === 'available' || w.st === 'exhibition';
function seriesList() {
  const names = [...new Set(DATA.works.map(w => w.ser).filter(Boolean))];
  const latest = n => Math.max(...DATA.works.filter(w => w.ser === n).map(w => +w.y || 0));
  const order = S.seriesOrder || [];
  names.sort((a, b) => { const ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia > -1 || ib > -1) return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    return latest(b) - latest(a) || a.localeCompare(b); });
  return names.map(n => { const ws = DATA.works.filter(w => w.ser === n), ys = ws.map(w => +w.y).filter(Boolean);
    const cover = byRef((S.seriesCover || {})[n]) || ws[ws.length - 1];
    const desc = (C.series || {})[n]?.desc || '';
    return { name: n, slug: slug(n), works: ws, cover, desc, years: ys.length ? (Math.min(...ys) === Math.max(...ys) ? `${Math.max(...ys)}` : `${Math.min(...ys)}–${Math.max(...ys)}`) : '' }; });
}
const statusTxt = w => w.st === 'sold' ? 'Sold' : w.st === 'reserved' ? 'On hold' : w.st === 'nfs' ? 'Not for sale' : w.st === 'exhibition' ? 'On exhibition' : 'Available';
const price = w => w.pr ? new Intl.NumberFormat('en-US', { style: 'currency', currency: P.cur || 'USD', maximumFractionDigits: 0 }).format(w.pr) : '';

// ---------- pieces ----------
function tile(w) {
  return `<li><button class="tile" data-ref="${esc(w.inv)}">
    <span class="sq"><img src="${esc(img(w))}" alt="${esc(w.t)}" loading="lazy"></span>
    <span class="cap"><b class="disp">${esc(w.t)}</b><span>${esc([w.y, w.dim].filter(Boolean).join(' · '))}</span>
    ${((S.details || {})[w.inv] || []).length ? `<span class="lc">${S.details[w.inv].length} things to find</span>` : ''}
    ${w.st === 'sold' ? '<span class="st sold">Sold</span>' : w.st === 'reserved' ? '<span class="st">On hold</span>' : ''}</span>
  </button></li>`;
}
function bindTiles(root, list) {
  root.querySelectorAll('.tile[data-ref]').forEach(b => b.onclick = () => openWork(b.dataset.ref, list));
}
function openWork(ref, list) {
  let i = list.findIndex(w => w.inv === ref); if (i < 0) return;
  const d = document.createElement('dialog'); d.className = 'work'; document.body.append(d);
  const draw = () => { const w = list[i], det = ((S.details || {})[w.inv] || []).map(x => ({ ...x })), found = new Set();
    const msg = `Hello Alvar, I'm interested in "${w.t}" (${w.y}${w.inv ? ', ref. ' + w.inv : ''}). Could you tell me more about it?`;
    d.innerHTML = `<div class="w-img"><div class="w-pic"><img src="${esc(img(w))}" alt="${esc(w.t)}"><div class="marks"></div></div></div>
    <div class="w-inf">
      <div class="w-bar"><button data-go="-1" aria-label="Previous work">←</button><button data-go="1" aria-label="Next work">→</button><button class="x" aria-label="Close">×</button></div>
      <p class="kick">${esc(w.ser)}</p>
      <h2 class="disp">${esc(w.t)}</h2>
      <dl><dt>Year</dt><dd>${esc(w.y)}</dd><dt>Medium</dt><dd>${esc(w.med)}</dd>${w.dim ? `<dt>Size</dt><dd>${esc(w.dim)}</dd>` : ''}</dl>
      ${det.length ? `<section class="hunt"><h3 class="disp">Can you find…</h3><ul>${det.map((x, k) => `<li data-k="${k}"><span class="box" aria-hidden="true"></span>${esc(x.find)}</li>`).join('')}</ul>
        <p class="hunt-st mu small" aria-live="polite">Click on the painting where you spot it.</p><button class="linkish reveal">Show me</button></section>` : ''}
      <p class="w-st ${w.st || 'available'}"><span class="dot"></span>${statusTxt(w)}${available(w) && price(w) ? ' · ' + price(w) : ''}</p>
      ${w.st === 'sold' || w.st === 'nfs'
        ? `<p class="mu">This piece has found a home. Ask about a similar painting or a commission.</p><a class="btn" href="${mail('Similar to ' + w.t, msg.replace('interested in', 'interested in something like'))}">Ask about something similar</a>`
        : `<a class="btn pri" href="${mail('Collect: ' + w.t, msg)}">Inquire to collect</a><p class="mu small">Opens an email to ${esc(email)}. I reply personally with price, framing and delivery.</p>`}
    </div>`;
    d.querySelector('.x').onclick = () => d.close();
    d.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { i = (i + +b.dataset.go + list.length) % list.length; draw(); });
    const pic = d.querySelector('.w-pic'), im = pic.querySelector('img'), marks = pic.querySelector('.marks'), box = d.querySelector('.w-img');
    const fit = () => { if (!im.naturalWidth) return; const r = im.naturalWidth / im.naturalHeight, cw = box.clientWidth - 40, ch = Math.min(innerHeight * (innerWidth < 820 ? .58 : .78), 900);
      let W = Math.min(cw, 900), H = W / r; if (H > ch) { H = ch; W = H * r; } im.style.width = W + 'px'; im.style.height = H + 'px'; };
    im.complete ? fit() : im.addEventListener('load', fit); d._fit = fit;
    const at = e => { const b = im.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height, b }; };
    if (!det.length) return;
    const st = d.querySelector('.hunt-st');
    const mark = (k, how) => { if (found.has(k)) return; found.add(k); const x = det[k];
      marks.insertAdjacentHTML('beforeend', `<span class="mark ${how}" style="left:${x.x * 100}%;top:${x.y * 100}%"><i></i><b>${esc(x.find)}</b></span>`);
      d.querySelector(`.hunt li[data-k="${k}"]`).classList.add('got');
      const n = [...found].length; st.textContent = n === det.length ? (how === 'shown' ? 'There they are. Now look again, there is always more.' : `You found all ${n}. Nice eye.`) : `${n} of ${det.length} found.`; };
    pic.addEventListener('click', e => { const { x, y, b } = at(e), r = b.width / b.height;
      let best = -1, bd = 0.09; det.forEach((p, k) => { if (found.has(k)) return; const dd = Math.hypot((p.x - x) * Math.max(r, 1), (p.y - y) * Math.max(1 / r, 1)); if (dd < bd) { bd = dd; best = k; } });
      if (best > -1) mark(best, 'got'); else { st.textContent = 'Not there. Keep looking…'; } });
    d.querySelector('.reveal').onclick = () => det.forEach((x, k) => mark(k, 'shown'));
  };
  const onR = () => d._fit && d._fit(); addEventListener('resize', onR);
  d.addEventListener('close', () => { removeEventListener('resize', onR); d.remove(); });
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { i = (i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length; draw(); } });
  d.showModal(); draw();
}
function seriesGrid(list) {
  return `<ul class="grid series">${list.map(s => `<li><a class="tile" href="series.html?s=${s.slug}">
    <span class="sq"><img src="${esc(img(s.cover))}" alt="" loading="lazy"></span>
    <span class="cap"><b class="disp">${esc(s.name)}</b><span>${esc(s.years)} · ${s.works.length} ${s.works.length === 1 ? 'work' : 'works'}</span></span></a></li>`).join('')}</ul>`;
}

// ---------- hero carousel ----------
function heroSlides() {
  return (S.hero || []).map(h => typeof h === 'string' ? { ref: h } : h).map(h => {
    const w = h.ref ? byRef(h.ref) : null;
    const src = h.src ? (/^https:/.test(h.src) ? h.src : h.src) : img(w);
    return src ? { src, w, focus: h.focus || '50% 50%', text: h.text || '' } : null; }).filter(Boolean);
}
function hero() {
  const ss = heroSlides(); if (!ss.length) return '';
  return `<section class="hero" aria-roledescription="carousel" aria-label="Featured">
    ${ss.map((h, k) => `<figure class="h-slide${k ? '' : ' on'}" aria-roledescription="slide" aria-label="${k + 1} of ${ss.length}"${k ? ' aria-hidden="true"' : ''}>
      <img src="${esc(h.src)}" alt="${esc(h.w ? h.w.t : h.text)}" style="object-position:${esc(h.focus)};transform-origin:${esc(h.focus)}"${k > 1 ? ' loading="lazy"' : ''}>
      <figcaption>${h.w ? `<button class="h-cap" data-ref="${esc(h.w.inv)}"><b class="disp">${esc(h.w.t)}</b><span>${esc(h.w.ser)}, ${esc(h.w.y)}</span><span class="more">Look closer →</span></button>`
        : h.text ? `<span class="h-cap"><b class="disp">${esc(h.text)}</b></span>` : ''}</figcaption>
    </figure>`).join('')}
    <button class="h-arrow h-prev" aria-label="Previous">←</button><button class="h-arrow h-next" aria-label="Next">→</button>
    <div class="h-ctl"><div class="h-dots">${ss.map((h, k) => `<button aria-label="Slide ${k + 1}"${k ? '' : ' aria-current="true"'}><i></i></button>`).join('')}</div>
      <button class="h-play" aria-label="Pause slideshow">Pause</button></div>
  </section>`;
}
function startHero(root) {
  const el = root.querySelector('.hero'); if (!el) return;
  const slides = [...el.querySelectorAll('.h-slide')], dots = [...el.querySelectorAll('.h-dots button')], play = el.querySelector('.h-play');
  const secs = S.heroSeconds || 6; el.style.setProperty('--secs', secs + 's');
  let i = 0, timer = null, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = n => { i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.toggleAttribute('aria-hidden', k !== i); });
    dots.forEach((d, k) => { d.toggleAttribute('aria-current', k === i); d.classList.toggle('past', k < i); }); };
  const tick = () => { clearTimeout(timer); el.classList.toggle('paused', paused); if (!paused) timer = setTimeout(() => { show(i + 1); tick(); }, secs * 1000); };
  const restart = n => { show(n); el.classList.add('reset'); void el.offsetWidth; el.classList.remove('reset'); tick(); };
  el.querySelector('.h-prev').onclick = () => restart(i - 1);
  el.querySelector('.h-next').onclick = () => restart(i + 1);
  dots.forEach((d, k) => d.onclick = () => restart(k));
  play.onclick = () => { paused = !paused; play.textContent = paused ? 'Play' : 'Pause'; play.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow'); tick(); };
  el.querySelectorAll('.h-cap[data-ref]').forEach(b => b.onclick = () => { paused = true; tick(); openWork(b.dataset.ref, heroSlides().map(h => h.w).filter(Boolean)); });
  document.addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight') restart(i + 1); if (e.key === 'ArrowLeft') restart(i - 1); });
  let x0 = null; el.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  el.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) restart(i + (dx < 0 ? 1 : -1)); x0 = null; });
  if (paused) play.textContent = 'Play';
  tick();
}

// ---------- pages ----------
const PAGES = {
  home() {
    return hero() || PAGES.work();
  },
  closer() {
    const D = S.details || {}, ws = DATA.works.filter(w => (D[w.inv] || []).length);
    return `<section class="wrap"><div class="pg-h"><h1 class="disp">Look closer</h1>
      <p class="lead">My paintings are full of small things: a cat in a window, a sign, a bit of trash on the curb. Open a painting and see how many you can find.</p></div>
      <ul class="grid works" data-list="closer">${ws.map(tile).join('')}</ul></section>`;
  },
  work() {
    return `<section class="wrap"><div class="pg-h"><h1 class="disp">Work</h1><p class="mu">Paintings by series, newest first. Open a series to see every piece.</p></div>${seriesGrid(seriesList())}</section>`;
  },
  series() {
    const ss = seriesList(), k = ss.findIndex(s => s.slug === new URLSearchParams(location.search).get('s'));
    if (k < 0) return PAGES.work();
    const s = ss[k], ws = [...s.works].sort((a, b) => (+b.y || 0) - (+a.y || 0) || a.o - b.o), prev = ss[k - 1], next = ss[k + 1];
    document.title = `${s.name} · ${P.name}`;
    return `<section class="wrap"><p class="crumb"><a href="work.html">Work</a> / ${esc(s.name)}</p>
      <div class="pg-h"><h1 class="disp">${esc(s.name)}</h1><p class="mu">${esc(s.years)} · ${ws.length} ${ws.length === 1 ? 'work' : 'works'}</p>${s.desc ? `<p class="lead">${esc(s.desc)}</p>` : ''}</div>
      <ul class="grid works" data-list="series">${ws.map(tile).join('')}</ul>
      <nav class="pager" aria-label="Other series">${prev ? `<a href="series.html?s=${prev.slug}">← ${esc(prev.name)}</a>` : '<span></span>'}${next ? `<a href="series.html?s=${next.slug}">${esc(next.name)} →</a>` : ''}</nav></section>`;
  },
  collect() {
    const ways = S.ways || [], ss = seriesList().filter(s => s.works.some(available));
    return `<section class="wrap"><div class="pg-h"><h1 class="disp">Collect</h1><p class="lead">Bring a painting home, commission one of your own, or borrow work for a space. Every inquiry comes straight to me.</p></div>
      <nav class="jump" aria-label="On this page">${ways.map(w => `<a href="#${esc(w.id)}">${esc(w.title)}</a>`).join('')}</nav>
      ${ways.map(w => `<section class="way" id="${esc(w.id)}"><h2 class="disp">${esc(w.title)}</h2><div><p>${esc(w.text)}</p>
        ${w.prices ? `<table class="prices"><caption class="sr">Commission prices</caption><tbody>${w.prices.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>` : ''}
        <a class="btn${w.href ? '' : ' pri'}" href="${w.href ? esc(w.href) : mail(w.subject || w.title, '')}">${esc(w.action)}</a></div></section>`).join('')}
      <section id="available" class="avail"><div class="sec-h"><h2 class="disp">Available work</h2>
        <label class="pick">Series <select id="f-ser"><option value="">All series</option>${ss.map(s => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('')}</select></label></div>
        <ul class="grid works" data-list="avail"></ul></section></section>`;
  },
  about() {
    const ex = S.exhibitions || {}, yrs = Object.keys(ex).sort((a, b) => b - a);
    return `<section class="wrap about"><div class="pg-h"><h1 class="disp">About</h1></div>
      <div class="bio"><span class="logo big" aria-hidden="true"></span><div>${(P.bio || '').split('\n').map(p => `<p>${esc(p)}</p>`).join('')}
        <p><a class="btn" href="contact.html">Get in touch</a></p></div></div>
      <section class="cv"><h2 class="disp">Exhibitions</h2>
        ${yrs.map(y => `<div class="cv-y"><h3 class="disp">${esc(y)}</h3><ul>${ex[y].map(e => { const solo = /\(solo\)\s*$/i.test(e);
          return `<li>${esc(e.replace(/\s*\(solo\)\s*$/i, ''))}${solo ? ' <span class="tag">Solo</span>' : ''}</li>`; }).join('')}</ul></div>`).join('')}</section>
      ${(S.education || []).length ? `<section class="cv"><h2 class="disp">Education</h2><div class="cv-y"><ul class="plain">${S.education.map(([y, t]) => `<li><span class="mu">${esc(y)}</span> ${esc(t)}</li>`).join('')}</ul></div></section>` : ''}
    </section>`;
  },
  contact() {
    return `<section class="wrap contact"><div class="pg-h"><h1 class="disp">Contact</h1><p class="lead">For collecting, commissions, staging, shows or press, write to me directly.</p></div>
      <div class="c-grid">
        <a class="c-card" href="${mail('Hello')}"><span class="kick">Email</span><b class="disp">${esc(email)}</b></a>
        ${igHandle ? `<a class="c-card" href="https://www.instagram.com/${esc(igHandle)}/" rel="noopener"><span class="kick">Instagram</span><b class="disp">@${esc(igHandle)}</b></a>` : ''}
        <div class="c-card"><span class="kick">Studio</span><b class="disp">San Francisco, CA</b><span class="mu">Studio visits by appointment.</span></div>
      </div></section>`;
  }
};

function after(root) {
  if (page === 'home') { startHero(root); document.body.classList.add('is-home'); }
  const cl = root.querySelector('[data-list="closer"]');
  if (cl) bindTiles(cl, [...cl.querySelectorAll('[data-ref]')].map(b => byRef(b.dataset.ref)));
  const sl = root.querySelector('[data-list="series"]');
  if (sl) bindTiles(sl, [...sl.querySelectorAll('[data-ref]')].map(b => byRef(b.dataset.ref)));
  const av = root.querySelector('[data-list="avail"]');
  if (av) { const sel = root.querySelector('#f-ser');
    const draw = () => { const list = seriesList().flatMap(s => s.works).filter(w => available(w) && (!sel.value || w.ser === sel.value));
      av.innerHTML = list.length ? list.map(tile).join('') : '<li class="mu">Nothing available in this series right now.</li>'; bindTiles(av, list); };
    sel.onchange = draw; draw(); }
  const mb = document.querySelector('.menu-btn');
  mb.onclick = () => { const o = mb.getAttribute('aria-expanded') !== 'true'; mb.setAttribute('aria-expanded', o); document.body.classList.toggle('nav-open', o); };
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

// ---------- intro: a line shoots up and draws the logo (home, once per visit) ----------
function intro() {
  if (page !== 'home' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try { if (sessionStorage.getItem('aj.intro')) return; sessionStorage.setItem('aj.intro', '1'); } catch {}
  const W = innerWidth, H = innerHeight, k = Math.min(W * .26, H * .22, 150) / 200, lw = 200 * k, lh = 224 * k;
  const ox = (W - lw) / 2, oy = (H - lh) / 2, X = x => (ox + x * k).toFixed(1), Y = y => (oy + y * k).toFixed(1);
  // the logo as one continuous line (centre of each bar, in the logo's own 200 × 224 units)
  const logo = [[15, 209], [15, 15], [186, 15], [186, 209], [72, 209], [72, 74], [129, 74], [129, 158], [129, 130], [72, 130]];
  const lead = `M${X(100)} ${H + 20} V${Y(262)} H${X(15)} V${Y(209)}`;
  const body = logo.map(([x, y], n) => `${n ? 'L' : 'M'}${X(x)} ${Y(y)}`).join(' ');
  const o = document.createElement('div'); o.className = 'intro-ov'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path class="snake" d="${lead} ${body.replace(/^M[^L]*/, '')}" stroke-width="${(29 * k).toFixed(1)}"/></svg>
    <span class="logo" style="width:${lw}px;left:${ox}px;top:${oy}px"></span>`;
  document.body.append(o); document.documentElement.classList.add('intro-on');
  const path = o.querySelector('.snake'), L = path.getTotalLength(), leadL = (H + 20 - +Y(262)) + Math.abs(+X(100) - +X(15)) + (+Y(262) - +Y(209));
  path.style.strokeDasharray = `${L} ${L}`;
  const ease = 'cubic-bezier(.55,0,.25,1)';
  const draw = path.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1300, easing: ease, fill: 'forwards' });
  draw.onfinish = () => {
    // the lead-in line retracts into the logo, like the tail of the snake catching up
    path.animate([{ strokeDasharray: `0 0 ${L} ${L}` }, { strokeDasharray: `0 ${leadL} ${L} ${L}` }], { duration: 380, easing: 'ease-in-out', fill: 'forwards' })
      .onfinish = () => { o.classList.add('done'); setTimeout(() => o.classList.add('out'), 260); setTimeout(() => { o.remove(); document.documentElement.classList.remove('intro-on'); }, 900); };
  };
  o.addEventListener('click', () => { o.classList.add('out'); setTimeout(() => o.remove(), 500); document.documentElement.classList.remove('intro-on'); });
}

async function boot() {
  intro();
  const shell = document.getElementById('app');
  shell.innerHTML = header() + '<main id="main"><p class="loading wrap">Loading…</p></main>' + footer();
  DATA = await window.CAT.load();
  const main = document.getElementById('main');
  main.innerHTML = (PAGES[page] || PAGES.home)();
  after(main); popup();
}
boot();
})();
