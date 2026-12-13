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
const NAV = [['work.html', 'Work', ['work', 'series']], ['collect.html', 'Collect', ['collect']], ['about.html', 'About', ['about']], ['contact.html', 'Contact', ['contact']]];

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
    ${w.st === 'sold' ? '<span class="st sold">Sold</span>' : w.st === 'reserved' ? '<span class="st">On hold</span>' : ''}</span>
  </button></li>`;
}
function bindTiles(root, list) {
  root.querySelectorAll('.tile[data-ref]').forEach(b => b.onclick = () => openWork(b.dataset.ref, list));
}
function openWork(ref, list) {
  let i = list.findIndex(w => w.inv === ref); if (i < 0) return;
  const d = document.createElement('dialog'); d.className = 'work'; document.body.append(d);
  const draw = () => { const w = list[i];
    const msg = `Hello Alvar, I'm interested in "${w.t}" (${w.y}${w.inv ? ', ref. ' + w.inv : ''}). Could you tell me more about it?`;
    d.innerHTML = `<div class="w-img"><img src="${esc(img(w))}" alt="${esc(w.t)}"></div>
    <div class="w-inf">
      <div class="w-bar"><button data-go="-1" aria-label="Previous work">←</button><button data-go="1" aria-label="Next work">→</button><button class="x" aria-label="Close">×</button></div>
      <p class="kick">${esc(w.ser)}</p>
      <h2 class="disp">${esc(w.t)}</h2>
      <dl><dt>Year</dt><dd>${esc(w.y)}</dd><dt>Medium</dt><dd>${esc(w.med)}</dd>${w.dim ? `<dt>Size</dt><dd>${esc(w.dim)}</dd>` : ''}</dl>
      <p class="w-st ${w.st || 'available'}"><span class="dot"></span>${statusTxt(w)}${available(w) && price(w) ? ' · ' + price(w) : ''}</p>
      ${w.st === 'sold' || w.st === 'nfs'
        ? `<p class="mu">This piece has found a home. Ask about a similar painting or a commission.</p><a class="btn" href="${mail('Similar to ' + w.t, msg.replace('interested in', 'interested in something like'))}">Ask about something similar</a>`
        : `<a class="btn pri" href="${mail('Collect: ' + w.t, msg)}">Inquire to collect</a><p class="mu small">Opens an email to ${esc(email)}. I reply personally with price, framing and delivery.</p>`}
    </div>`;
    d.querySelector('.x').onclick = () => d.close();
    d.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { i = (i + +b.dataset.go + list.length) % list.length; draw(); });
  };
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { i = (i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length; draw(); } });
  draw(); d.showModal();
}
function seriesGrid(list) {
  return `<ul class="grid series">${list.map(s => `<li><a class="tile" href="series.html?s=${s.slug}">
    <span class="sq"><img src="${esc(img(s.cover))}" alt="" loading="lazy"></span>
    <span class="cap"><b class="disp">${esc(s.name)}</b><span>${esc(s.years)} · ${s.works.length} ${s.works.length === 1 ? 'work' : 'works'}</span></span></a></li>`).join('')}</ul>`;
}

// ---------- hero carousel ----------
function hero() {
  const ws = (S.hero || []).map(byRef).filter(Boolean);
  if (!ws.length) return '';
  return `<section class="hero" aria-roledescription="carousel" aria-label="Featured paintings">
    <div class="h-track">${ws.map((w, k) => `<figure class="h-slide${k ? '' : ' on'}" aria-roledescription="slide" aria-label="${k + 1} of ${ws.length}" ${k ? 'aria-hidden="true"' : ''}>
      <div class="h-bg" style="background-image:url('${esc(img(w))}')"></div>
      <img src="${esc(img(w))}" alt="${esc(w.t)}, ${esc(w.y)}" ${k > 1 ? 'loading="lazy"' : ''}>
      <figcaption><a href="series.html?s=${slug(w.ser)}"><span class="kick">${esc(w.ser)}</span><b class="disp">${esc(w.t)}</b><span class="mu">${esc(w.y)}${w.dim ? ' · ' + esc(w.dim) : ''}</span><span class="more">View the series →</span></a></figcaption>
    </figure>`).join('')}</div>
    <div class="h-ctl">
      <button class="h-prev" aria-label="Previous painting">←</button>
      <div class="h-dots">${ws.map((w, k) => `<button aria-label="Show ${esc(w.t)}"${k ? '' : ' aria-current="true"'}></button>`).join('')}</div>
      <button class="h-next" aria-label="Next painting">→</button>
      <button class="h-play" aria-label="Pause slideshow">❚❚</button>
    </div>
  </section>`;
}
function startHero(root) {
  const el = root.querySelector('.hero'); if (!el) return;
  const slides = [...el.querySelectorAll('.h-slide')], dots = [...el.querySelectorAll('.h-dots button')], play = el.querySelector('.h-play');
  let i = 0, timer = null, paused = matchMedia('(prefers-reduced-motion: reduce)').matches, hover = false;
  const show = n => { i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.toggleAttribute('aria-hidden', k !== i); });
    dots.forEach((d, k) => d.toggleAttribute('aria-current', k === i)); };
  const tick = () => { clearTimeout(timer); if (!paused && !hover) timer = setTimeout(() => { show(i + 1); tick(); }, (S.heroSeconds || 6) * 1000); };
  const setPlay = () => { play.textContent = paused ? '▶' : '❚❚'; play.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow'); tick(); };
  el.querySelector('.h-prev').onclick = () => { show(i - 1); tick(); };
  el.querySelector('.h-next').onclick = () => { show(i + 1); tick(); };
  dots.forEach((d, k) => d.onclick = () => { show(k); tick(); });
  play.onclick = () => { paused = !paused; setPlay(); };
  el.addEventListener('mouseenter', () => { hover = true; tick(); }); el.addEventListener('mouseleave', () => { hover = false; tick(); });
  el.addEventListener('focusin', () => { hover = true; tick(); }); el.addEventListener('focusout', () => { hover = false; tick(); });
  let x0 = null; el.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  el.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { show(i + (dx < 0 ? 1 : -1)); tick(); } x0 = null; });
  setPlay();
}

// ---------- pages ----------
const PAGES = {
  home() {
    const ss = seriesList(), ways = S.ways || [];
    return `${hero()}
    <section class="intro wrap"><h1 class="disp">${esc(P.name)}</h1><p>${esc(S.tagline || '')}</p>
      <div class="acts"><a class="btn pri" href="work.html">See the work</a><a class="btn" href="collect.html">Collect</a></div></section>
    <section class="wrap"><div class="sec-h"><h2 class="disp">Series</h2><a href="work.html">All series →</a></div>${seriesGrid(ss.slice(0, 8))}</section>
    ${ways.length ? `<section class="wrap ways-strip"><div class="sec-h"><h2 class="disp">Ways to collect</h2></div>
      <ul class="ways">${ways.map(w => `<li><a href="collect.html#${esc(w.id)}"><b class="disp">${esc(w.title)}</b><span>${esc(w.text.split('. ')[0])}.</span><span class="more">${esc(w.action)} →</span></a></li>`).join('')}</ul></section>` : ''}`;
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
  if (page === 'home') startHero(root);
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

async function boot() {
  const shell = document.getElementById('app');
  shell.innerHTML = header() + '<main id="main"><p class="loading wrap">Loading…</p></main>' + footer();
  DATA = await window.CAT.load();
  const main = document.getElementById('main');
  main.innerHTML = (PAGES[page] || PAGES.home)();
  after(main); popup();
}
boot();
})();
