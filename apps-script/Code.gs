/**
 * The CHRO's Call: response collector for a Google Sheet.
 * 1. Create a Google Sheet in your Drive. 2. Extensions > Apps Script, paste this file.
 * 3. Change INSTRUCTOR_KEY. 4. Deploy > New deployment > Web app
 *    (Execute as: Me, Who has access: Anyone). Copy the /exec URL into config.js.
 * One row per participant in the "players" tab, updated after every call and after feedback.
 */
const INSTRUCTOR_KEY = 'change-me-before-class';
const SHEET = 'players';
const CALLS = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const p = JSON.parse(e.postData.contents);
    if (p.action !== 'save' || !p.id) return json({ error: 'bad request' });
    const fb = p.feedback || {};
    const rec = {
      id: String(p.id).slice(0, 40), session: p.session || '', updated: new Date(),
      name: String(p.name || '').slice(0, 60), calls_made: p.n || 0,
      business_total: p.fin || 0, people_total: p.ppl || 0, finished: p.done ? 'yes' : 'no'
    };
    CALLS.forEach(function (r, i) {
      const c = (p.calls || {})[r];
      const k = 'c' + (i + 1) + '_';
      rec[k + 'levers'] = c ? JSON.stringify(c.v) : '';
      rec[k + 'business'] = c ? c.fin : '';
      rec[k + 'people'] = c ? c.ppl : '';
      rec[k + 'memo'] = c ? String(c.memo || '').slice(0, 500) : '';
    });
    CALLS.forEach(function (r, i) { rec['fb_conf_c' + (i + 1)] = fb.conf ? fb.conf[r] : ''; });
    rec.fb_hardest = fb.hard || ''; rec.fb_useful = fb.useful || '';
    rec.fb_most_useful = fb.best || ''; rec.fb_unclear = fb.unclear || ''; rec.fb_will_do = fb.act || '';
    rec.raw = JSON.stringify({ calls: p.calls || {}, feedback: p.feedback || null });
    upsert_(rec);
    return json({ ok: true });
  } catch (err) {
    return json({ error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const q = e.parameter || {};
  if (q.action === 'data') {
    if (q.key !== INSTRUCTOR_KEY) return json({ error: 'Wrong instructor key' });
    const players = rows_().filter(function (r) { return !q.session || r.session === q.session; }).map(function (r) {
      let raw = {};
      try { raw = JSON.parse(r.raw || '{}'); } catch (x) {}
      return { id: r.id, name: r.name, fin: Number(r.business_total) || 0, ppl: Number(r.people_total) || 0,
               n: Number(r.calls_made) || 0, done: r.finished === 'yes', calls: raw.calls || {}, feedback: raw.feedback || null };
    });
    return json({ players: players });
  }
  return json({ ok: true, service: "The CHRO's Call collector" });
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
}

function clean_(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'string' && /^[=+\-@]/.test(v)) return "'" + v;   // stop formula injection from free text
  return v;
}

function upsert_(rec) {
  const sh = sheet_();
  const lastCol = sh.getLastColumn();
  let headers = lastCol ? sh.getRange(1, 1, 1, lastCol).getValues()[0] : [];
  const missing = Object.keys(rec).filter(function (k) { return headers.indexOf(k) < 0; });
  if (missing.length) {
    sh.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]);
    headers = headers.concat(missing);
    sh.setFrozenRows(1);
  }
  const row = headers.map(function (h) { return clean_(rec[h]); });
  const idCol = headers.indexOf('id') + 1;
  const n = sh.getLastRow();
  if (n >= 2) {
    const ids = sh.getRange(2, idCol, n - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === rec.id) { sh.getRange(i + 2, 1, 1, row.length).setValues([row]); return; }
    }
  }
  sh.appendRow(row);
}

function rows_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  const values = sh.getDataRange().getValues();
  const headers = values.shift();
  return values.map(function (r) {
    const o = {};
    headers.forEach(function (h, i) { o[h] = r[i] instanceof Date ? r[i].toISOString() : r[i]; });
    return o;
  });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
