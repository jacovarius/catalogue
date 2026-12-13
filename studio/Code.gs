/**
 * Alvar Jacomet · Studio
 * A private editing page for the Inventory tab. Only the owner's Google account can open it
 * (Deploy → Web app → "Who has access: Only myself").
 */
const TAB = 'Inventory';
const PREFIX = 'AJ';
const REPO = 'jacovarius/catalogue';           // where the website (and its photos) live
const SITE = 'https://jacovarius.github.io/catalogue/';
const NCOL = 17;                                // A..Q. Column Q (Catalogue ID) is filled by the Claude studio: leave it alone.
const FIELDS = ['inv','t','y','ser','med','dim','sup','kind','qty','st','pr','pub','loc','buyer','soldOn','notes'];

function doGet() {
  const t = HtmlService.createTemplateFromFile('Index');
  t.SITE = SITE;
  return t.evaluate()
    .setTitle('Studio · Alvar Jacomet')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setFaviconUrl(SITE + 'assets/logo.png');
}

function sheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(TAB);
  if (!sh) throw new Error('Could not find the "' + TAB + '" tab.');
  return sh;
}

function fmtDate_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(v == null ? '' : v).trim();
}

/** Everything the page needs in one call. */
function getData() {
  const sh = sheet_();
  const n = sh.getLastRow();
  const vals = n > 1 ? sh.getRange(2, 1, n - 1, NCOL).getValues() : [];
  const works = [];
  vals.forEach((r, i) => {
    if (!String(r[1]).trim()) return;            // no title = empty row
    const w = { row: i + 2 };
    FIELDS.forEach((k, j) => { w[k] = k === 'soldOn' ? fmtDate_(r[j]) : (r[j] instanceof Date ? fmtDate_(r[j]) : r[j]); });
    w.id = String(r[16] || '');
    works.push(w);
  });
  return { works, photoUpload: !!PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN'), sheetUrl: SpreadsheetApp.getActive().getUrl() };
}

function nextRef_(vals, year) {
  const re = new RegExp('^' + PREFIX + '-' + year + '-(\\d+)$');
  let max = 0;
  vals.forEach(r => { const m = String(r[0]).trim().match(re); if (m) max = Math.max(max, +m[1]); });
  return PREFIX + '-' + year + '-' + String(max + 1).padStart(3, '0');
}

function clean_(w) {
  const s = v => String(v == null ? '' : v).trim();
  const num = v => { v = s(v).replace(/[^\d.]/g, ''); return v === '' ? '' : +v; };
  const title = s(w.t);
  if (!title) throw new Error('Every work needs a title.');
  const y = Math.round(+s(w.y));
  if (!(y >= 1990 && y <= 2100)) throw new Error('Year should be a 4-digit year, like 2026.');
  const KIND = ['Original', 'Limited edition', 'Print'];
  const ST = ['', 'Available', 'On hold', 'Sold', 'Not for sale', 'On exhibition'];
  const kind = KIND.indexOf(s(w.kind)) >= 0 ? s(w.kind) : 'Original';
  const st = ST.indexOf(s(w.st)) >= 0 ? s(w.st) : '';
  return {
    inv: s(w.inv), t: title, y: y, ser: s(w.ser), med: s(w.med), dim: s(w.dim), sup: s(w.sup),
    kind: kind, qty: kind === 'Original' ? '' : num(w.qty), st: st, pr: num(w.pr),
    pub: s(w.pub) === 'No' ? 'No' : 'Yes', loc: s(w.loc), buyer: s(w.buyer),
    soldOn: s(w.soldOn) || (st === 'Sold' ? Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd') : ''),
    notes: s(w.notes)
  };
}

/** Add a new work (no row) or update an existing one (found by its reference code). */
function saveWork(input) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();
    const w = clean_(input);
    const n = sh.getLastRow();
    const vals = n > 1 ? sh.getRange(2, 1, n - 1, NCOL).getValues() : [];
    let row = 0;
    const was = String(input.origInv || input.inv || '').trim();
    if (was) {
      const i = vals.findIndex(r => String(r[0]).trim() === was);
      if (i < 0) throw new Error('Could not find ' + was + ' in the sheet. It may have been changed elsewhere: reload the page.');
      row = i + 2;
    }
    if (w.inv && w.inv !== was && vals.some(r => String(r[0]).trim() === w.inv)) throw new Error('Reference ' + w.inv + ' is already used by another work.');
    if (!row) {
      if (!w.inv) w.inv = nextRef_(vals, w.y);
      // reuse the first blank row (the sheet keeps some padding), else append
      const blank = vals.findIndex(r => r.every(c => String(c).trim() === ''));
      row = blank >= 0 ? blank + 2 : n + 1;
    }
    sh.getRange(row, 1, 1, FIELDS.length).setValues([FIELDS.map(k => w[k])]);
    return { ok: true, inv: w.inv, data: getData() };
  } finally {
    lock.releaseLock();
  }
}

/** Put a photo on the website: images/<Reference>.jpg in the GitHub repository. */
function uploadPhoto(inv, base64) {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) throw new Error('Photo upload is not set up yet (see step 2 of the instructions).');
  if (!/^[A-Za-z0-9-]+$/.test(inv)) throw new Error('Save the work first, so it has a reference code.');
  const url = 'https://api.github.com/repos/' + REPO + '/contents/images/' + encodeURIComponent(inv) + '.jpg';
  const head = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' };
  let sha = null;
  const got = UrlFetchApp.fetch(url, { headers: head, muteHttpExceptions: true });
  if (got.getResponseCode() === 200) sha = JSON.parse(got.getContentText()).sha;
  const body = { message: 'Photo for ' + inv, content: base64 };
  if (sha) body.sha = sha;
  const res = UrlFetchApp.fetch(url, { method: 'put', headers: head, contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true });
  const code = res.getResponseCode();
  if (code !== 200 && code !== 201) {
    if (code === 401 || code === 403) throw new Error('GitHub refused the photo: the access key may have expired. Make a new one (step 2 of the instructions).');
    throw new Error('GitHub did not accept the photo (error ' + code + ').');
  }
  return { ok: true };
}
