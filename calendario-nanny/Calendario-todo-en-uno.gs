/**
 * Calendario compartido (Google Apps Script) — todo en un solo archivo.
 *
 * Solo cambia lo que está dentro de CONFIG. Lo demás no hace falta tocarlo.
 */
const CONFIG = {
  // Nombre que verá la familia para los eventos de la niñera (por ejemplo, su nombre).
  NANNY_NAME: 'Nanny',

  // Nombre para los eventos de la familia (por ejemplo, 'Familia Pérez').
  FAMILY_NAME: 'Familia',

  // Título que aparece arriba de la página.
  APP_TITLE: 'Nuestro calendario',

  // Código de acceso. Déjalo vacío ('') si no quieres pedir código.
  // Ejemplo: '2468'
  PIN: '',

  // Correos que reciben un aviso cuando alguien agrega un evento.
  // Déjalo vacío [] si no quieres avisos.
  // Ejemplo: ['nanny@gmail.com', 'mama@gmail.com', 'papa@gmail.com']
  NOTIFY_EMAILS: [],
};

// ------------------------------------------------------------------
// No hace falta tocar nada de aquí para abajo.
// ------------------------------------------------------------------

const SHEET_NAME = 'Eventos';
const HEADERS = ['id', 'seriesId', 'title', 'date', 'start', 'end', 'who', 'notes', 'createdAt', 'updatedAt'];
const MAX_REPEATS = 60;

function doGet() {
  return HtmlService.createHtmlOutput(PAGE_HTML)
    .setTitle(CONFIG.APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/** Datos públicos que la página necesita antes del código de acceso. */
function getConfig() {
  return {
    nanny: CONFIG.NANNY_NAME,
    family: CONFIG.FAMILY_NAME,
    title: CONFIG.APP_TITLE,
    needPin: !!String(CONFIG.PIN || '').trim(),
  };
}

function listEvents(pin) {
  checkPin_(pin);
  return readAll_();
}

/**
 * Crea o actualiza un evento. Si es nuevo y trae repeatUntil,
 * crea una copia cada semana hasta esa fecha.
 */
function saveEvent(pin, ev, repeatUntil) {
  checkPin_(pin);
  const clean = validate_(ev);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();
    const now = new Date().toISOString();

    if (ev && ev.id) {
      const rowIndex = findRow_(sh, String(ev.id));
      if (rowIndex < 0) throw new Error('NOT_FOUND');
      const old = rowToObj_(sh.getRange(rowIndex, 1, 1, HEADERS.length).getValues()[0]);
      const updated = Object.assign({}, old, clean, { updatedAt: now });
      sh.getRange(rowIndex, 1, 1, HEADERS.length).setValues([objToRow_(updated)]);
    } else {
      const dates = [clean.date];
      if (repeatUntil) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(repeatUntil)) throw new Error('BAD_INPUT');
        let d = parseYmd_(clean.date);
        const end = parseYmd_(repeatUntil);
        while (dates.length < MAX_REPEATS) {
          d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7);
          if (d > end) break;
          dates.push(fmtYmd_(d));
        }
      }
      const seriesId = dates.length > 1 ? Utilities.getUuid() : '';
      const rows = dates.map(function (date) {
        return objToRow_(Object.assign({}, clean, {
          id: Utilities.getUuid(),
          seriesId: seriesId,
          date: date,
          createdAt: now,
          updatedAt: now,
        }));
      });
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
      notify_(clean, dates.length);
    }
  } finally {
    lock.releaseLock();
  }
  return readAll_();
}

/** Borra un evento, o toda su serie si wholeSeries es true. */
function deleteEvent(pin, id, wholeSeries) {
  checkPin_(pin);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();
    const last = sh.getLastRow();
    if (last < 2) return [];
    const values = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
    let seriesId = '';
    for (let i = 0; i < values.length; i++) {
      if (String(values[i][0]) === String(id)) { seriesId = String(values[i][1] || ''); break; }
    }
    for (let i = values.length - 1; i >= 0; i--) {
      const match = String(values[i][0]) === String(id) ||
        (wholeSeries && seriesId && String(values[i][1]) === seriesId);
      if (match) sh.deleteRow(i + 2);
    }
  } finally {
    lock.releaseLock();
  }
  return readAll_();
}

// ---------- helpers ----------

function checkPin_(pin) {
  const expected = String(CONFIG.PIN || '').trim();
  if (expected && String(pin || '').trim() !== expected) throw new Error('PIN');
}

/**
 * La hoja donde se guardan los eventos. Si el código está dentro de una hoja de
 * Google, usa esa hoja; si no, crea una ("Calendario - datos") la primera vez.
 */
function spreadsheet_() {
  const bound = SpreadsheetApp.getActiveSpreadsheet();
  if (bound) return bound;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SPREADSHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) { /* se creará otra */ }
  }
  const ss = SpreadsheetApp.create(CONFIG.APP_TITLE + ' - datos');
  props.setProperty('SPREADSHEET_ID', ss.getId());
  return ss;
}

function sheet_() {
  const ss = spreadsheet_();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange(1, 1, sh.getMaxRows(), HEADERS.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function readAll_() {
  const sh = sheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, HEADERS.length).getValues()
    .map(rowToObj_)
    .filter(function (e) { return e.id && e.date; });
}

function findRow_(sh, id) {
  const last = sh.getLastRow();
  if (last < 2) return -1;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return i + 2;
  return -1;
}

function rowToObj_(row) {
  const o = {};
  HEADERS.forEach(function (h, i) {
    let v = row[i];
    if (v instanceof Date) {
      v = (h === 'start' || h === 'end')
        ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'HH:mm')
        : Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    }
    o[h] = v === null || v === undefined ? '' : String(v);
  });
  return o;
}

function objToRow_(o) {
  return HEADERS.map(function (h) { return o[h] === undefined ? '' : String(o[h]); });
}

function validate_(ev) {
  if (!ev || typeof ev !== 'object') throw new Error('BAD_INPUT');
  const title = String(ev.title || '').trim().slice(0, 120);
  const date = String(ev.date || '');
  const start = String(ev.start || '');
  const end = String(ev.end || '');
  const who = ev.who === 'family' ? 'family' : 'nanny';
  const notes = String(ev.notes || '').trim().slice(0, 1000);
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!title) throw new Error('TITLE');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('BAD_INPUT');
  if (start && !time.test(start)) throw new Error('BAD_INPUT');
  if (end && !time.test(end)) throw new Error('BAD_INPUT');
  if (start && end && end <= start) throw new Error('END');
  return { title: title, date: date, start: start, end: start ? end : '', who: who, notes: notes };
}

function parseYmd_(s) {
  const p = s.split('-').map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}

function fmtYmd_(d) {
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}

function notify_(ev, count) {
  const to = (CONFIG.NOTIFY_EMAILS || []).filter(String).join(',');
  if (!to) return;
  try {
    const who = ev.who === 'family' ? CONFIG.FAMILY_NAME : CONFIG.NANNY_NAME;
    const when = ev.date + (ev.start ? ' ' + ev.start + (ev.end ? '–' + ev.end : '') : '');
    const repeat = count > 1 ? '\nSe repite cada semana (' + count + ' veces).' : '';
    MailApp.sendEmail({
      to: to,
      subject: CONFIG.APP_TITLE + ': ' + ev.title + ' (' + ev.date + ')',
      body: who + ' agregó un evento:\n\n' + ev.title + '\n' + when + repeat +
        (ev.notes ? '\n\nNotas: ' + ev.notes : '') +
        '\n\nVer el calendario: ' + ScriptApp.getService().getUrl(),
    });
  } catch (e) {
    console.warn('No se pudo enviar el aviso: ' + e);
  }
}

// ------------------------------------------------------------------
// La página (no hace falta tocarla).
// ------------------------------------------------------------------
const PAGE_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Calendario</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #f4ead9;
    --surface: #fffaf1;
    --ink: #3b2416;
    --muted: #7a5c47;
    --line: #e8d6bb;
    --family: #b23a26;
    --family-soft: #f8ddd3;
    --family-ink: #7a2213;
    --nanny: #c58a1a;
    --nanny-soft: #f9e8c2;
    --nanny-ink: #6b4506;
    --brown: #6b3e22;
    --focus: #3b2416;
    --radius: 12px;
    --shadow: 0 1px 2px rgba(0,0,0,.06), 0 4px 16px rgba(0,0,0,.06);
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: Nunito, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    background: var(--bg) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Cg fill='none' stroke='%237a4a2a' stroke-opacity='.09' stroke-width='2'%3E%3Cpath d='M48 14 L82 48 L48 82 L14 48 Z'/%3E%3Cpath d='M48 30 L66 48 L48 66 L30 48 Z'/%3E%3C/g%3E%3Cg fill='%23b23a26' fill-opacity='.07'%3E%3Cpath d='M48 42 L54 48 L48 54 L42 48 Z'/%3E%3Cpath d='M0 0 L8 0 L0 8 Z'/%3E%3Cpath d='M96 0 L96 8 L88 0 Z'/%3E%3Cpath d='M0 96 L0 88 L8 96 Z'/%3E%3Cpath d='M96 96 L88 96 L96 88 Z'/%3E%3C/g%3E%3C/svg%3E") repeat; color: var(--ink); font-size: 16px; line-height: 1.4;
    -webkit-font-smoothing: antialiased;
  }
  button, input, textarea, select { font: inherit; color: inherit; }
  button { cursor: pointer; }
  :focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
  .band { height: 16px; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='16' viewBox='0 0 48 16'%3E%3Crect width='48' height='16' fill='%236b3e22'/%3E%3Cpath d='M0 16 L8 4 L16 16 Z' fill='%23b23a26'/%3E%3Cpath d='M16 16 L24 4 L32 16 Z' fill='%23d9a23a'/%3E%3Cpath d='M32 16 L40 4 L48 16 Z' fill='%23b23a26'/%3E%3Cpath d='M20 16 L24 10 L28 16 Z' fill='%236b3e22'/%3E%3Cpath d='M4 16 L8 10 L12 16 Z' fill='%23f3e3c8'/%3E%3Cpath d='M36 16 L40 10 L44 16 Z' fill='%23f3e3c8'/%3E%3C/svg%3E") repeat-x; background-size: 48px 16px; }
  .band.bottom { position: fixed; left: 0; right: 0; bottom: 0; height: 8px; background-size: 24px 8px; z-index: 5; }
  .babies { display: flex; gap: 4px; align-items: flex-end; flex: none; }
  .babies svg { display: block; }
  .title-row { display: flex; align-items: center; gap: 10px; flex: 1 1 auto; min-width: 0; }
  .wrap { max-width: 960px; margin: 0 auto; padding: 18px 16px 104px; }

  header { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
  header .title-row h1 { font-size: 24px; font-weight: 800; letter-spacing: -.01em; margin: 0; flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .chip {
    display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 12px;
    border: 1px solid var(--line); background: var(--surface); border-radius: 999px; font-size: 14px;
  }
  .dot { width: 10px; height: 10px; border-radius: 50%; flex: none; }
  .dot.family { background: var(--family); }
  .dot.nanny { background: var(--nanny); }

  .layout { display: grid; gap: 16px; }
  @media (min-width: 860px) { .layout { grid-template-columns: 1.4fr 1fr; align-items: start; } }

  .card { background: var(--surface); border: 1px solid var(--line); overflow: hidden; border-radius: var(--radius); box-shadow: var(--shadow); }

  .card.cal::before { content: ""; display: block; height: 6px; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='16' viewBox='0 0 48 16'%3E%3Crect width='48' height='16' fill='%236b3e22'/%3E%3Cpath d='M0 16 L8 4 L16 16 Z' fill='%23b23a26'/%3E%3Cpath d='M16 16 L24 4 L32 16 Z' fill='%23d9a23a'/%3E%3Cpath d='M32 16 L40 4 L48 16 Z' fill='%23b23a26'/%3E%3Cpath d='M20 16 L24 10 L28 16 Z' fill='%236b3e22'/%3E%3Cpath d='M4 16 L8 10 L12 16 Z' fill='%23f3e3c8'/%3E%3Cpath d='M36 16 L40 10 L44 16 Z' fill='%23f3e3c8'/%3E%3C/svg%3E") repeat-x; background-size: 18px 6px; }
  .month-head { display: flex; align-items: center; gap: 8px; padding: 12px 12px 8px; }
  .month-head h2 { margin: 0; font-size: 18px; flex: 1; }
  .icon-btn {
    width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--line);
    background: var(--surface); display: inline-grid; place-items: center; font-size: 18px;
  }
  .text-btn { height: 40px; padding: 0 14px; border-radius: 10px; border: 1px solid var(--line); background: var(--surface); font-size: 14px; }

  .legend { display: flex; gap: 16px; padding: 0 12px 8px; font-size: 13px; color: var(--muted); flex-wrap: wrap; }
  .legend span { display: inline-flex; align-items: center; gap: 6px; }

  .grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); padding: 0 8px 8px; }
  .dow { text-align: center; font-size: 12px; color: var(--muted); padding: 6px 0; text-transform: uppercase; letter-spacing: .03em; }
  .day {
    min-height: 56px; border: 0; background: transparent; border-radius: 10px; padding: 6px 4px;
    display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; min-width: 0;
  }
  .day .num { font-size: 15px; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; }
  .day.other .num { color: #c4ad93; }
  .day.today .num { background: var(--family); color: #fff; font-weight: 600; }
  .day.selected { background: #f1e0c4; }
  .day .marks { display: flex; gap: 3px; flex-wrap: wrap; justify-content: center; min-height: 8px; }
  .day .marks .dot { width: 7px; height: 7px; }
  .day .pills { display: none; width: 100%; flex-direction: column; gap: 2px; }
  @media (min-width: 640px) {
    .day { min-height: 92px; align-items: stretch; }
    .day .num { align-self: center; }
    .day .marks { display: none; }
    .day .pills { display: flex; }
    .pill { font-size: 11px; line-height: 1.3; padding: 2px 4px; border-radius: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: left; }
    .pill.family { background: var(--family-soft); color: var(--family-ink); }
    .pill.nanny { background: var(--nanny-soft); color: var(--nanny-ink); }
    .more { font-size: 11px; color: var(--muted); }
  }

  .side { display: grid; gap: 16px; }
  .section-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 14px 14px 6px; }
  .section-head h3 { margin: 0; font-size: 16px; }
  .list { list-style: none; margin: 0; padding: 4px 8px 10px; }
  .ev {
    width: 100%; display: flex; gap: 10px; text-align: left; border: 0; background: transparent;
    padding: 10px 8px; border-radius: 10px; align-items: flex-start;
  }
  .ev:hover { background: #f7ead6; }
  .ev .bar { width: 4px; align-self: stretch; border-radius: 4px; flex: none; }
  .ev .bar.family { background: var(--family); }
  .ev .bar.nanny { background: var(--nanny); }
  .ev .body { flex: 1; min-width: 0; }
  .ev .t { font-weight: 600; word-wrap: break-word; }
  .ev .meta { font-size: 13px; color: var(--muted); }
  .ev .notes { font-size: 13px; color: var(--muted); margin-top: 2px; white-space: pre-wrap; word-wrap: break-word; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .tag { display: inline-block; font-size: 12px; padding: 1px 8px; border-radius: 999px; margin-top: 4px; }
  .tag.family { background: var(--family-soft); color: var(--family-ink); }
  .tag.nanny { background: var(--nanny-soft); color: var(--nanny-ink); }
  .empty { display: flex; align-items: center; gap: 10px; padding: 8px 16px 16px; color: var(--muted); font-size: 14px; }
  .empty button { margin-top: 8px; }

  .fab {
    position: fixed; right: 20px; bottom: calc(24px + env(safe-area-inset-bottom)); height: 56px; padding: 0 22px;
    border-radius: 28px; border: 0; background: var(--brown); color: #fff; font-weight: 600; font-size: 16px;
    box-shadow: 0 6px 20px rgba(0,0,0,.2); display: inline-flex; align-items: center; gap: 8px;
  }
  .fab span { font-size: 22px; line-height: 1; }

  .primary { height: 44px; padding: 0 18px; border-radius: 10px; border: 0; background: var(--brown); color: #fff; font-weight: 600; }
  .danger { height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #e7c2c2; background: #fff; color: #a11d1d; font-weight: 600; }
  .ghost { height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid var(--line); background: #fff; }

  /* Overlays */
  .overlay { position: fixed; inset: 0; background: rgba(20,20,20,.38); display: none; align-items: flex-end; justify-content: center; z-index: 20; }
  .overlay.open { display: flex; animation: fade .15s ease-out; }
  @media (min-width: 640px) { .overlay { align-items: center; } }
  .sheet {
    background: var(--surface); width: 100%; max-width: 520px; max-height: 92vh; overflow: auto;
    border-radius: 16px 16px 0 0; padding: 20px 20px calc(20px + env(safe-area-inset-bottom));
    animation: up .18s ease-out;
  }
  @media (min-width: 640px) { .sheet { border-radius: 16px; } }
  .sheet h2 { margin: 0 0 16px; font-size: 22px; font-weight: 800; }
  .sheet .hero-baby { display: flex; justify-content: center; margin: -4px 0 10px; }
  .sheet p.hint { margin: -8px 0 16px; color: var(--muted); font-size: 14px; }
  @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes up { from { transform: translateY(16px); opacity: .6; } to { transform: none; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .overlay.open, .sheet { animation: none; } }

  .field { margin-bottom: 14px; }
  .field > label, .field > .lbl { display: block; font-size: 14px; font-weight: 600; margin-bottom: 6px; }
  .field input[type=text], .field input[type=date], .field input[type=time], .field input[type=password], .field textarea {
    width: 100%; height: 44px; padding: 0 12px; border: 1px solid #cfccc5; border-radius: 10px; background: #fff;
  }
  .field textarea { height: 84px; padding: 10px 12px; resize: vertical; }
  .field .err { color: #a11d1d; font-size: 13px; margin-top: 4px; display: none; }
  .field.invalid input { border-color: #a11d1d; }
  .field.invalid .err { display: block; }
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .check { display: flex; align-items: center; gap: 10px; font-size: 15px; min-height: 44px; }
  .check input { width: 20px; height: 20px; }
  .seg { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .seg button {
    height: 48px; border-radius: 10px; border: 1px solid #cfccc5; background: var(--surface); display: inline-flex;
    align-items: center; justify-content: center; gap: 8px; font-weight: 700; padding: 0 8px; min-width: 0;
  }
  .seg button span.name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .seg button[aria-pressed=true].family { border-color: var(--family); background: var(--family-soft); color: var(--family-ink); }
  .seg button[aria-pressed=true].nanny { border-color: var(--nanny); background: var(--nanny-soft); color: var(--nanny-ink); }
  .actions { display: flex; gap: 10px; margin-top: 18px; flex-wrap: wrap; }
  .actions .spacer { flex: 1; }
  .stack { display: grid; gap: 10px; }
  .stack button { width: 100%; }

  .toast {
    position: fixed; left: 50%; bottom: calc(92px + env(safe-area-inset-bottom)); transform: translateX(-50%);
    background: var(--ink); color: #fff; padding: 10px 16px; border-radius: 10px; font-size: 14px; z-index: 30;
    display: none; max-width: calc(100% - 32px);
  }
  .toast.show { display: block; }
  .banner { background: #fdf1d2; border: 1px solid #ecd49a; color: #5c4306; padding: 8px 12px; border-radius: 10px; font-size: 13px; margin-bottom: 12px; }
  .loading { padding: 40px 16px; text-align: center; color: var(--muted); }
  .sync { font-size: 12px; color: var(--muted); text-align: right; padding: 0 12px 10px; }
  .hidden { display: none !important; }
</style>
</head>
<body>
<div class="band" aria-hidden="true"></div>
<div class="band bottom" aria-hidden="true"></div>
<div class="wrap">
  <div id="demoBanner" class="banner hidden" data-t="demo"></div>
  <header>
    <div class="title-row">
      <span class="babies" aria-hidden="true"><svg width="40" height="37" viewBox="0 0 48 44" aria-hidden="true"><circle cx="11" cy="11" r="8" fill="#8a5432"/><circle cx="37" cy="11" r="8" fill="#8a5432"/><circle cx="11" cy="11" r="4" fill="#e9b98f"/><circle cx="37" cy="11" r="4" fill="#e9b98f"/><circle cx="24" cy="25" r="17" fill="#a0653d"/><ellipse cx="24" cy="31" rx="8" ry="6.5" fill="#f1cfa8"/><circle cx="18" cy="22" r="2" fill="#3b2416"/><circle cx="30" cy="22" r="2" fill="#3b2416"/><ellipse cx="24" cy="28.5" rx="2.6" ry="2" fill="#3b2416"/><path d="M21.5 33 Q24 35 26.5 33" stroke="#3b2416" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="14" cy="29" r="2.4" fill="#e7967f" opacity=".6"/><circle cx="34" cy="29" r="2.4" fill="#e7967f" opacity=".6"/></svg><svg width="20" height="29" viewBox="0 0 30 44" aria-hidden="true"><circle cx="15" cy="12" r="11" fill="#d9a23a"/><path d="M4.5 9 H25.5 M4 15 H26" stroke="#b23a26" stroke-width="2.6"/><circle cx="15" cy="12" r="11" fill="none" stroke="#6b3e22" stroke-width="1.5"/><rect x="12.5" y="22" width="5" height="12" rx="2.5" fill="#b23a26"/><circle cx="15" cy="38" r="4.5" fill="none" stroke="#6b3e22" stroke-width="2.4"/></svg><svg width="16" height="29" viewBox="0 0 24 44" aria-hidden="true"><path d="M9 3 Q12 -1 15 3 L15 7 L9 7 Z" fill="#e7a98f"/><rect x="5" y="7" width="14" height="5" rx="1.5" fill="#b23a26"/><rect x="4" y="12" width="16" height="29" rx="5" fill="#fff7e8" stroke="#6b3e22" stroke-width="1.6"/><rect x="5.5" y="25" width="13" height="14.5" rx="3.5" fill="#f3dca7"/><path d="M14 17 H18 M14 22 H18 M14 27 H18" stroke="#6b3e22" stroke-width="1.4" stroke-linecap="round"/></svg></span>
      <h1 id="appTitle"></h1>
    </div>
    <button class="chip" id="langBtn" type="button" aria-label="Language / Idioma"></button>
    <button class="chip" id="meBtn" type="button"><span class="dot" id="meDot"></span><span id="meName"></span></button>
  </header>

  <div id="loading" class="loading" data-t="loading"></div>

  <div id="app" class="layout hidden">
    <section class="card cal" aria-labelledby="monthTitle">
      <div class="month-head">
        <button class="icon-btn" id="prevBtn" type="button" aria-label="‹">‹</button>
        <h2 id="monthTitle"></h2>
        <button class="text-btn" id="todayBtn" type="button" data-t="today"></button>
        <button class="icon-btn" id="nextBtn" type="button" aria-label="›">›</button>
      </div>
      <div class="legend">
        <span><span class="dot family"></span><span id="legFamily"></span></span>
        <span><span class="dot nanny"></span><span id="legNanny"></span></span>
      </div>
      <div class="grid" id="grid" role="grid"></div>
      <div class="sync" id="syncInfo"></div>
    </section>

    <div class="side">
      <section class="card">
        <div class="section-head">
          <h3 id="dayTitle"></h3>
          <button class="text-btn" id="addDayBtn" type="button">+ <span data-t="add"></span></button>
        </div>
        <ul class="list" id="dayList"></ul>
      </section>
      <section class="card">
        <div class="section-head"><h3 data-t="upcoming"></h3></div>
        <ul class="list" id="upList"></ul>
      </section>
    </div>
  </div>
</div>

<button class="fab hidden" id="fab" type="button"><span>+</span><span data-t="add"></span></button>

<!-- Evento -->
<div class="overlay" id="evOverlay" role="dialog" aria-modal="true" aria-labelledby="evTitle">
  <form class="sheet" id="evForm" novalidate>
    <h2 id="evTitle"></h2>
    <div class="field" id="fTitle">
      <label for="title" data-t="title"></label>
      <input type="text" id="title" maxlength="120" autocomplete="off">
      <div class="err" data-t="titleReq"></div>
    </div>
    <div class="field">
      <span class="lbl" data-t="who"></span>
      <div class="seg" id="whoSeg">
        <button type="button" class="family" data-who="family" aria-pressed="false"><span class="dot family"></span><span class="name" id="segFamily"></span></button>
        <button type="button" class="nanny" data-who="nanny" aria-pressed="false"><span class="dot nanny"></span><span class="name" id="segNanny"></span></button>
      </div>
    </div>
    <div class="field">
      <label for="date" data-t="date"></label>
      <input type="date" id="date" required>
    </div>
    <label class="check"><input type="checkbox" id="allDay"> <span data-t="allDay"></span></label>
    <div class="row2" id="timeRow">
      <div class="field">
        <label for="start" data-t="start"></label>
        <input type="time" id="start">
      </div>
      <div class="field" id="fEnd">
        <label for="end" data-t="end"></label>
        <input type="time" id="end">
        <div class="err" data-t="endBefore"></div>
      </div>
    </div>
    <div id="repeatBox">
      <label class="check"><input type="checkbox" id="repeat"> <span data-t="repeat"></span></label>
      <div class="field hidden" id="fUntil">
        <label for="until" data-t="until"></label>
        <input type="date" id="until">
        <div class="err" data-t="untilReq"></div>
      </div>
    </div>
    <div class="field">
      <label for="notes" data-t="notes"></label>
      <textarea id="notes" maxlength="1000"></textarea>
    </div>
    <div class="actions">
      <button type="button" class="danger hidden" id="delBtn" data-t="del"></button>
      <span class="spacer"></span>
      <button type="button" class="ghost" id="cancelBtn" data-t="cancel"></button>
      <button type="submit" class="primary" id="saveBtn" data-t="save"></button>
    </div>
  </form>
</div>

<!-- Confirmar borrado -->
<div class="overlay" id="delOverlay" role="dialog" aria-modal="true" aria-labelledby="delTitle">
  <div class="sheet">
    <h2 id="delTitle"></h2>
    <div class="stack">
      <button type="button" class="danger" id="delOne"></button>
      <button type="button" class="danger hidden" id="delAll" data-t="delAll"></button>
      <button type="button" class="ghost" id="delCancel" data-t="keep"></button>
    </div>
  </div>
</div>

<!-- ¿Quién eres? -->
<div class="overlay" id="meOverlay" role="dialog" aria-modal="true" aria-labelledby="meTitle">
  <div class="sheet">
    <div class="hero-baby" aria-hidden="true"><svg width="72" height="66" viewBox="0 0 48 44" aria-hidden="true"><circle cx="11" cy="11" r="8" fill="#8a5432"/><circle cx="37" cy="11" r="8" fill="#8a5432"/><circle cx="11" cy="11" r="4" fill="#e9b98f"/><circle cx="37" cy="11" r="4" fill="#e9b98f"/><circle cx="24" cy="25" r="17" fill="#a0653d"/><ellipse cx="24" cy="31" rx="8" ry="6.5" fill="#f1cfa8"/><circle cx="18" cy="22" r="2" fill="#3b2416"/><circle cx="30" cy="22" r="2" fill="#3b2416"/><ellipse cx="24" cy="28.5" rx="2.6" ry="2" fill="#3b2416"/><path d="M21.5 33 Q24 35 26.5 33" stroke="#3b2416" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="14" cy="29" r="2.4" fill="#e7967f" opacity=".6"/><circle cx="34" cy="29" r="2.4" fill="#e7967f" opacity=".6"/></svg></div>
    <h2 id="meTitle" data-t="whoAreYou"></h2>
    <p class="hint" data-t="whoHint"></p>
    <div class="seg" id="meSeg">
      <button type="button" class="family" data-who="family" aria-pressed="false"><span class="dot family"></span><span class="name" id="meFamily"></span></button>
      <button type="button" class="nanny" data-who="nanny" aria-pressed="false"><span class="dot nanny"></span><span class="name" id="meNanny"></span></button>
    </div>
  </div>
</div>

<!-- Código -->
<div class="overlay" id="pinOverlay" role="dialog" aria-modal="true" aria-labelledby="pinTitle">
  <form class="sheet" id="pinForm" novalidate>
    <h2 id="pinTitle" data-t="pin"></h2>
    <p class="hint" data-t="pinHint"></p>
    <div class="field" id="fPin">
      <label for="pin" data-t="pin"></label>
      <input type="password" id="pin" inputmode="numeric" autocomplete="current-password">
      <div class="err" data-t="wrongPin"></div>
    </div>
    <div class="actions"><span class="spacer"></span><button type="submit" class="primary" data-t="enter"></button></div>
  </form>
</div>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
(function () {
  'use strict';

  // ---------- Textos (español / English) ----------
  var T = {
    es: {
      loading: 'Cargando calendario…', today: 'Hoy', add: 'Agregar evento', upcoming: 'Próximos eventos',
      noEvents: 'No hay eventos este día.', noUpcoming: 'No hay eventos próximos.',
      title: 'Qué es', who: '¿De quién es?', date: 'Fecha', allDay: 'Todo el día', start: 'Empieza', end: 'Termina',
      repeat: 'Repetir cada semana', until: 'Repetir hasta', notes: 'Notas (opcional)',
      save: 'Guardar evento', cancel: 'Cancelar', del: 'Borrar', keep: 'No borrar',
      newEv: 'Nuevo evento', editEv: 'Editar evento',
      delQ: '¿Borrar “{t}”?', delOne: 'Borrar este evento', delOneSeries: 'Borrar solo este día', delAll: 'Borrar todas las semanas',
      whoAreYou: '¿Quién eres?', whoHint: 'Así tus eventos salen con tu color. Puedes cambiarlo cuando quieras.',
      pin: 'Código de acceso', pinHint: 'Escribe el código que te compartieron.', enter: 'Entrar', wrongPin: 'Ese código no es correcto. Revísalo e inténtalo otra vez.',
      titleReq: 'Escribe qué es el evento.', endBefore: 'La hora de fin debe ser después de la de inicio.', untilReq: 'Elige una fecha después del evento.',
      saved: 'Evento guardado', deleted: 'Evento borrado', saveErr: 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
      loadErr: 'No se pudo actualizar. Lo intentaremos otra vez en un momento.', allDayLbl: 'Todo el día', weekly: 'Cada semana',
      updated: 'Actualizado {t}', saving: 'Guardando…',
      demo: 'Modo de prueba: los eventos se guardan solo en este dispositivo. Al publicarlo en Google, se comparten con todos.'
    },
    en: {
      loading: 'Loading calendar…', today: 'Today', add: 'Add event', upcoming: 'Upcoming',
      noEvents: 'Nothing on this day.', noUpcoming: 'No upcoming events.',
      title: 'What is it', who: 'Whose is it?', date: 'Date', allDay: 'All day', start: 'Starts', end: 'Ends',
      repeat: 'Repeat every week', until: 'Repeat until', notes: 'Notes (optional)',
      save: 'Save event', cancel: 'Cancel', del: 'Delete', keep: 'Keep it',
      newEv: 'New event', editEv: 'Edit event',
      delQ: 'Delete “{t}”?', delOne: 'Delete this event', delOneSeries: 'Delete only this day', delAll: 'Delete every week',
      whoAreYou: 'Who are you?', whoHint: 'Your events will show in your color. You can change this anytime.',
      pin: 'Access code', pinHint: 'Enter the code you were given.', enter: 'Enter', wrongPin: 'That code isn’t right. Check it and try again.',
      titleReq: 'Add a name for the event.', endBefore: 'End time must be after the start time.', untilReq: 'Pick a date after the event.',
      saved: 'Event saved', deleted: 'Event deleted', saveErr: 'Couldn’t save. Check your connection and try again.',
      loadErr: 'Couldn’t refresh. We’ll try again shortly.', allDayLbl: 'All day', weekly: 'Weekly',
      updated: 'Updated {t}', saving: 'Saving…',
      demo: 'Test mode: events are saved on this device only. Once published on Google, everyone shares them.'
    }
  };

  var EMPTY_ICON = '<svg width="18" height="26" viewBox="0 0 30 44" aria-hidden="true"><circle cx="15" cy="12" r="11" fill="#d9a23a"/><path d="M4.5 9 H25.5 M4 15 H26" stroke="#b23a26" stroke-width="2.6"/><circle cx="15" cy="12" r="11" fill="none" stroke="#6b3e22" stroke-width="1.5"/><rect x="12.5" y="22" width="5" height="12" rx="2.5" fill="#b23a26"/><circle cx="15" cy="38" r="4.5" fill="none" stroke="#6b3e22" stroke-width="2.4"/></svg>';

  // ---------- Almacenamiento local seguro ----------
  var store = {
    get: function (k) { try { return localStorage.getItem('cal.' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('cal.' + k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem('cal.' + k); } catch (e) {} }
  };

  // ---------- Backend: Google Apps Script, o modo de prueba local ----------
  var isGoogle = typeof google !== 'undefined' && google.script && google.script.run;
  function call(fn) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (isGoogle) {
      return new Promise(function (resolve, reject) {
        var r = google.script.run.withSuccessHandler(resolve).withFailureHandler(reject);
        r[fn].apply(r, args);
      });
    }
    return Promise.resolve(demo[fn].apply(null, args));
  }
  var demo = (function () {
    function all() { try { return JSON.parse(store.get('demoEvents') || '[]'); } catch (e) { return []; } }
    function put(list) { store.set('demoEvents', JSON.stringify(list)); return list; }
    function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
    return {
      getConfig: function () { return { nanny: 'Nanny', family: 'Familia', title: 'Nuestro calendario', needPin: false }; },
      listEvents: function () { return all(); },
      saveEvent: function (pin, ev, until) {
        var list = all();
        if (ev.id) {
          list = list.map(function (e) { return e.id === ev.id ? Object.assign({}, e, ev) : e; });
          return put(list);
        }
        var dates = [ev.date];
        if (until) {
          var d = parse(ev.date), end = parse(until);
          while (dates.length < 60) { d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7); if (d > end) break; dates.push(ymd(d)); }
        }
        var sid = dates.length > 1 ? uid() : '';
        dates.forEach(function (dt) { list.push(Object.assign({}, ev, { id: uid(), seriesId: sid, date: dt })); });
        return put(list);
      },
      deleteEvent: function (pin, id, whole) {
        var list = all(), target = list.filter(function (e) { return e.id === id; })[0];
        var sid = target && target.seriesId;
        return put(list.filter(function (e) { return !(e.id === id || (whole && sid && e.seriesId === sid)); }));
      }
    };
  })();

  // ---------- Utilidades ----------
  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function t(k, vars) { var s = (T[lang] && T[lang][k]) || T.es[k] || k; if (vars) Object.keys(vars).forEach(function (v) { s = s.replace('{' + v + '}', vars[v]); }); return s; }
  function locale() { return lang === 'en' ? 'en-US' : 'es-CO'; }
  function fmtTime(hm) {
    if (!hm) return '';
    var p = hm.split(':'); var d = new Date(2000, 0, 1, +p[0], +p[1]);
    return d.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });
  }
  function timeLabel(e) {
    if (!e.start) return t('allDayLbl');
    return fmtTime(e.start) + (e.end ? ' – ' + fmtTime(e.end) : '');
  }
  function sortEv(a, b) {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    var as = a.start || '', bs = b.start || '';
    if (as !== bs) return as < bs ? -1 : 1;
    return (a.title || '').localeCompare(b.title || '');
  }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function whoName(w) { return w === 'family' ? cfg.family : cfg.nanny; }

  var toastTimer;
  function toast(msg) {
    var n = $('toast'); n.textContent = msg; n.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { n.classList.remove('show'); }, 3200);
  }

  // ---------- Estado ----------
  var lang = store.get('lang') || ((navigator.language || 'es').toLowerCase().indexOf('es') === 0 ? 'es' : 'en');
  var cfg = { nanny: 'Nanny', family: 'Familia', title: '', needPin: false };
  var pin = store.get('pin') || '';
  var me = store.get('me');
  var events = [];
  var today = ymd(new Date());
  var selected = today;
  var viewMonth = (function () { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })();
  var editing = null;
  var formWho = 'nanny';
  var busy = false;
  var lastSync = null;
  var lastFocus = null;

  // ---------- Textos estáticos ----------
  function applyText() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = t(n.getAttribute('data-t')); });
    $('langBtn').textContent = lang === 'es' ? 'EN' : 'ES';
    $('appTitle').textContent = cfg.title || (lang === 'es' ? 'Nuestro calendario' : 'Our calendar');
    document.title = $('appTitle').textContent;
    ['legFamily', 'segFamily', 'meFamily'].forEach(function (id) { $(id).textContent = cfg.family; });
    ['legNanny', 'segNanny', 'meNanny'].forEach(function (id) { $(id).textContent = cfg.nanny; });
    $('prevBtn').setAttribute('aria-label', lang === 'es' ? 'Mes anterior' : 'Previous month');
    $('nextBtn').setAttribute('aria-label', lang === 'es' ? 'Mes siguiente' : 'Next month');
    renderMe();
  }
  function renderMe() {
    $('meBtn').classList.toggle('hidden', !me);
    if (!me) return;
    $('meDot').className = 'dot ' + me;
    $('meName').textContent = whoName(me);
    $('meBtn').setAttribute('aria-label', t('whoAreYou') + ' ' + whoName(me));
  }

  // ---------- Calendario ----------
  function byDate() {
    var m = {};
    events.forEach(function (e) { (m[e.date] = m[e.date] || []).push(e); });
    Object.keys(m).forEach(function (k) { m[k].sort(sortEv); });
    return m;
  }

  function render() {
    var map = byDate();
    var y = viewMonth.getFullYear(), mo = viewMonth.getMonth();
    $('monthTitle').textContent = cap(viewMonth.toLocaleDateString(locale(), { month: 'long', year: 'numeric' }));

    var grid = $('grid'); grid.textContent = '';
    var weekStart = lang === 'en' ? 0 : 1;
    for (var i = 0; i < 7; i++) {
      var dd = new Date(2024, 0, 7 + weekStart + i); // 7 ene 2024 fue domingo
      grid.appendChild(el('div', 'dow', dd.toLocaleDateString(locale(), { weekday: 'short' }).replace('.', '')));
    }
    var first = new Date(y, mo, 1);
    var offset = (first.getDay() - weekStart + 7) % 7;
    var start = new Date(y, mo, 1 - offset);
    var lastDay = new Date(y, mo + 1, 0);
    var cells = Math.ceil((offset + lastDay.getDate()) / 7) * 7;

    for (var c = 0; c < cells; c++) {
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + c);
      var key = ymd(d);
      var list = map[key] || [];
      var b = el('button', 'day');
      b.type = 'button';
      b.dataset.date = key;
      if (d.getMonth() !== mo) b.classList.add('other');
      if (key === today) b.classList.add('today');
      if (key === selected) b.classList.add('selected');
      b.setAttribute('aria-label', d.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }) + (list.length ? ', ' + list.length + ' ' + (lang === 'es' ? 'eventos' : 'events') : ''));
      b.appendChild(el('span', 'num', String(d.getDate())));
      var marks = el('span', 'marks');
      list.slice(0, 4).forEach(function (e) { marks.appendChild(el('span', 'dot ' + e.who)); });
      b.appendChild(marks);
      var pills = el('span', 'pills');
      list.slice(0, 3).forEach(function (e) { pills.appendChild(el('span', 'pill ' + e.who, e.title)); });
      if (list.length > 3) pills.appendChild(el('span', 'more', '+' + (list.length - 3)));
      b.appendChild(pills);
      grid.appendChild(b);
    }

    // Día seleccionado
    var sd = parse(selected);
    $('dayTitle').textContent = selected === today
      ? t('today') + ', ' + sd.toLocaleDateString(locale(), { day: 'numeric', month: 'long' })
      : cap(sd.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }));
    fillList($('dayList'), map[selected] || [], false, t('noEvents'));

    // Próximos
    var up = events.filter(function (e) { return e.date >= today; }).sort(sortEv).slice(0, 8);
    fillList($('upList'), up, true, t('noUpcoming'));

    $('syncInfo').textContent = lastSync ? t('updated', { t: lastSync.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' }) }) : '';
  }

  function fillList(ul, list, showDate, emptyText) {
    ul.textContent = '';
    if (!list.length) { var li0 = el('li', 'empty'); li0.innerHTML = EMPTY_ICON; li0.appendChild(el('span', null, emptyText)); ul.appendChild(li0); return; }
    list.forEach(function (e) {
      var li = el('li');
      var b = el('button', 'ev'); b.type = 'button'; b.dataset.id = e.id;
      b.appendChild(el('span', 'bar ' + e.who));
      var body = el('span', 'body');
      body.appendChild(el('div', 't', e.title));
      var meta = timeLabel(e);
      if (showDate) meta = parse(e.date).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + meta;
      if (e.seriesId) meta += ' · ' + t('weekly');
      body.appendChild(el('div', 'meta', meta));
      if (e.notes) body.appendChild(el('div', 'notes', e.notes));
      body.appendChild(el('span', 'tag ' + e.who, whoName(e.who)));
      b.appendChild(body);
      li.appendChild(b);
      ul.appendChild(li);
    });
  }

  // ---------- Diálogos ----------
  function openOverlay(id, focusId) {
    lastFocus = document.activeElement;
    $(id).classList.add('open');
    setTimeout(function () { var f = focusId && $(focusId); if (f) f.focus(); }, 30);
  }
  function closeOverlay(id) {
    $(id).classList.remove('open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function anyOpen() { return !!document.querySelector('.overlay.open'); }

  function setWho(w) {
    formWho = w;
    document.querySelectorAll('#whoSeg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.who === w)); });
  }
  function clearErrors() { ['fTitle', 'fEnd', 'fUntil'].forEach(function (id) { $(id).classList.remove('invalid'); }); }
  function syncTimeUI() { $('timeRow').classList.toggle('hidden', $('allDay').checked); }

  function openForm(ev, date) {
    editing = ev || null;
    clearErrors();
    $('evTitle').textContent = ev ? t('editEv') : t('newEv');
    $('title').value = ev ? ev.title : '';
    $('date').value = ev ? ev.date : (date || selected);
    $('allDay').checked = ev ? !ev.start : false;
    $('start').value = ev ? ev.start : '';
    $('end').value = ev ? ev.end : '';
    $('notes').value = ev ? ev.notes : '';
    $('repeat').checked = false;
    $('until').value = '';
    $('fUntil').classList.add('hidden');
    $('repeatBox').classList.toggle('hidden', !!ev);
    $('delBtn').classList.toggle('hidden', !ev);
    setWho(ev ? ev.who : (me || 'nanny'));
    syncTimeUI();
    openOverlay('evOverlay', 'title');
  }

  function validate() {
    clearErrors();
    var ok = true;
    if (!$('title').value.trim()) { $('fTitle').classList.add('invalid'); ok = false; }
    var allDay = $('allDay').checked, s = $('start').value, e = $('end').value;
    if (!allDay && s && e && e <= s) { $('fEnd').classList.add('invalid'); ok = false; }
    if ($('repeat').checked && (!$('until').value || $('until').value <= $('date').value)) { $('fUntil').classList.add('invalid'); ok = false; }
    return ok;
  }

  function save(evt) {
    evt.preventDefault();
    if (busy) return;
    if (!$('date').value) $('date').value = selected;
    if (!validate()) { var bad = document.querySelector('.field.invalid input'); if (bad) bad.focus(); return; }
    var allDay = $('allDay').checked;
    var data = {
      title: $('title').value.trim(),
      date: $('date').value,
      start: allDay ? '' : $('start').value,
      end: allDay || !$('start').value ? '' : $('end').value,
      who: formWho,
      notes: $('notes').value.trim()
    };
    if (editing) data.id = editing.id;
    var until = !editing && $('repeat').checked ? $('until').value : '';
    busy = true; $('saveBtn').disabled = true; $('saveBtn').textContent = t('saving');
    call('saveEvent', pin, data, until).then(function (list) {
      events = list; lastSync = new Date();
      selected = data.date;
      var d = parse(data.date); viewMonth = new Date(d.getFullYear(), d.getMonth(), 1);
      closeOverlay('evOverlay'); render(); toast(t('saved'));
    }).catch(handleErr).then(function () {
      busy = false; $('saveBtn').disabled = false; $('saveBtn').textContent = t('save');
    });
  }

  function askDelete() {
    if (!editing) return;
    $('delTitle').textContent = t('delQ', { t: editing.title });
    $('delOne').textContent = editing.seriesId ? t('delOneSeries') : t('delOne');
    $('delAll').classList.toggle('hidden', !editing.seriesId);
    $('evOverlay').classList.remove('open');
    $('delOverlay').classList.add('open');
    setTimeout(function () { $('delCancel').focus(); }, 30);
  }
  function doDelete(whole) {
    if (busy || !editing) return;
    busy = true;
    call('deleteEvent', pin, editing.id, whole).then(function (list) {
      events = list; lastSync = new Date();
      $('delOverlay').classList.remove('open'); editing = null; render(); toast(t('deleted'));
    }).catch(handleErr).then(function () { busy = false; });
  }

  function handleErr(err) {
    var msg = String((err && err.message) || err || '');
    if (msg.indexOf('PIN') >= 0) { store.del('pin'); pin = ''; document.querySelectorAll('.overlay.open').forEach(function (o) { o.classList.remove('open'); }); askPin(true); return; }
    if (msg.indexOf('TITLE') >= 0) { $('fTitle').classList.add('invalid'); return; }
    if (msg.indexOf('END') >= 0) { $('fEnd').classList.add('invalid'); return; }
    toast(t('saveErr'));
  }

  // ---------- Carga y actualización ----------
  var refreshing = false;
  function refresh(first) {
    if (refreshing || (!first && (anyOpen() || busy))) return Promise.resolve();
    refreshing = true;
    return call('listEvents', pin).then(function (list) {
      events = list; lastSync = new Date();
      $('loading').classList.add('hidden'); $('app').classList.remove('hidden'); $('fab').classList.remove('hidden');
      render();
      if (!me) openOverlay('meOverlay');
    }).catch(function (err) {
      var msg = String((err && err.message) || err || '');
      if (msg.indexOf('PIN') >= 0) { store.del('pin'); pin = ''; askPin(!first); }
      else if (first) { $('loading').textContent = t('loadErr'); setTimeout(function () { refresh(true); }, 8000); }
      else toast(t('loadErr'));
    }).then(function () { refreshing = false; });
  }

  function askPin(wrong) {
    $('loading').classList.add('hidden');
    $('pin').value = '';
    $('fPin').classList.toggle('invalid', !!wrong);
    openOverlay('pinOverlay', 'pin');
  }

  // ---------- Eventos de la interfaz ----------
  $('grid').addEventListener('click', function (e) {
    var b = e.target.closest('.day'); if (!b) return;
    selected = b.dataset.date;
    var d = parse(selected);
    if (d.getMonth() !== viewMonth.getMonth()) viewMonth = new Date(d.getFullYear(), d.getMonth(), 1);
    render();
    if (window.innerWidth < 860) $('dayTitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  function listClick(e) {
    var b = e.target.closest('.ev'); if (!b) return;
    var ev = events.filter(function (x) { return x.id === b.dataset.id; })[0];
    if (ev) openForm(ev);
  }
  $('dayList').addEventListener('click', listClick);
  $('upList').addEventListener('click', listClick);
  $('prevBtn').addEventListener('click', function () { viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1); render(); });
  $('nextBtn').addEventListener('click', function () { viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1); render(); });
  $('todayBtn').addEventListener('click', function () { today = ymd(new Date()); selected = today; var d = new Date(); viewMonth = new Date(d.getFullYear(), d.getMonth(), 1); render(); });
  $('fab').addEventListener('click', function () { openForm(null, selected); });
  $('addDayBtn').addEventListener('click', function () { openForm(null, selected); });
  $('evForm').addEventListener('submit', save);
  $('cancelBtn').addEventListener('click', function () { closeOverlay('evOverlay'); });
  $('delBtn').addEventListener('click', askDelete);
  $('delOne').addEventListener('click', function () { doDelete(false); });
  $('delAll').addEventListener('click', function () { doDelete(true); });
  $('delCancel').addEventListener('click', function () { $('delOverlay').classList.remove('open'); $('evOverlay').classList.add('open'); });
  $('whoSeg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setWho(b.dataset.who); });
  $('allDay').addEventListener('change', syncTimeUI);
  $('repeat').addEventListener('change', function () {
    $('fUntil').classList.toggle('hidden', !$('repeat').checked);
    if ($('repeat').checked && !$('until').value && $('date').value) {
      var d = parse($('date').value); $('until').value = ymd(new Date(d.getFullYear(), d.getMonth() + 2, d.getDate()));
    }
  });
  $('title').addEventListener('input', function () { $('fTitle').classList.remove('invalid'); });
  ['start', 'end', 'allDay'].forEach(function (id) { $(id).addEventListener('input', function () { $('fEnd').classList.remove('invalid'); }); });
  ['until', 'date', 'repeat'].forEach(function (id) { $(id).addEventListener('input', function () { $('fUntil').classList.remove('invalid'); }); });

  $('meBtn').addEventListener('click', function () {
    document.querySelectorAll('#meSeg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.who === me)); });
    openOverlay('meOverlay');
  });
  $('meSeg').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    me = b.dataset.who; store.set('me', me); renderMe(); closeOverlay('meOverlay');
  });
  $('langBtn').addEventListener('click', function () {
    lang = lang === 'es' ? 'en' : 'es'; store.set('lang', lang); applyText(); if (!$('app').classList.contains('hidden')) render();
  });
  $('pinForm').addEventListener('submit', function (e) {
    e.preventDefault();
    pin = $('pin').value.trim(); if (!pin) { $('fPin').classList.add('invalid'); return; }
    store.set('pin', pin);
    $('pinOverlay').classList.remove('open');
    $('loading').classList.remove('hidden');
    refresh(true);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if ($('delOverlay').classList.contains('open')) { $('delCancel').click(); return; }
    if ($('evOverlay').classList.contains('open')) { closeOverlay('evOverlay'); return; }
    if ($('meOverlay').classList.contains('open') && me) { closeOverlay('meOverlay'); }
  });
  document.querySelectorAll('.overlay').forEach(function (o) {
    o.addEventListener('click', function (e) {
      if (e.target !== o) return;
      if (o.id === 'evOverlay') closeOverlay('evOverlay');
      else if (o.id === 'delOverlay') $('delCancel').click();
      else if (o.id === 'meOverlay' && me) closeOverlay('meOverlay');
    });
  });

  // Actualiza solo cada minuto y al volver a la página, para ver lo que agregaron los demás.
  setInterval(function () { today = ymd(new Date()); refresh(false); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(false); });

  // ---------- Arranque ----------
  applyText();
  if (!isGoogle) $('demoBanner').classList.remove('hidden');
  call('getConfig').then(function (c) {
    cfg = c; applyText();
    if (cfg.needPin && !pin) askPin(false); else refresh(true);
  }).catch(function () { $('loading').textContent = t('loadErr'); setTimeout(function () { location.reload(); }, 8000); });
})();
</script>
</body>
</html>
`;
