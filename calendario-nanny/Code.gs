/**
 * Calendario compartido — backend (Google Apps Script)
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
  return HtmlService.createHtmlOutputFromFile('Index')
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
