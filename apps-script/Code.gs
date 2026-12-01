/**
 * Backend del Baby Shower de Elenna — Google Apps Script + Google Sheets
 * 1) Crea una hoja de cálculo nueva → Extensiones → Apps Script → pega este archivo.
 * 2) Ejecuta setup() una vez (crea las pestañas "Regalos" y "Reservas").
 * 3) Implementar → Nueva implementación → Aplicación web
 *    Ejecutar como: Yo · Quién tiene acceso: Cualquier persona → copia la URL en config.js
 */
const HOJA_REGALOS = 'Regalos';
const HOJA_RESERVAS = 'Reservas';
const COLS_REGALOS = ['id', 'nombre', 'categoria', 'cantidad', 'link', 'imagen', 'emoji'];
const COLS_RESERVAS = ['fecha', 'id', 'regalo', 'nombre', 'telefono', 'mensaje'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let r = ss.getSheetByName(HOJA_REGALOS);
  if (!r) {
    r = ss.insertSheet(HOJA_REGALOS);
    r.appendRow(COLS_REGALOS);
    SEMILLA.forEach(g => r.appendRow([g[0], g[1], g[2], g[3], '', 'assets/regalos/' + g[0] + '.jpg', g[4]]));
    r.setFrozenRows(1);
  }
  let s = ss.getSheetByName(HOJA_RESERVAS);
  if (!s) {
    s = ss.insertSheet(HOJA_RESERVAS);
    s.appendRow(COLS_RESERVAS);
    s.setFrozenRows(1);
  }
  const h1 = ss.getSheetByName('Hoja 1');
  if (h1 && ss.getSheets().length > 2) ss.deleteSheet(h1);
}

function doGet(e) {
  try {
    if ((e.parameter.action || 'list') !== 'list') return json({ ok: false, error: 'Acción no válida' });
    return json({ ok: true, regalos: listar() });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const body = JSON.parse(e.postData.contents || '{}');
    if (body.action !== 'reserve') return json({ ok: false, error: 'Acción no válida' });

    const nombre = limpiar(body.nombre, 60);
    if (nombre.length < 2) return json({ ok: false, error: 'Escribe tu nombre.' });

    const regalo = listar().find(g => g.id === String(body.id));
    if (!regalo) return json({ ok: false, error: 'Regalo no encontrado.' });
    if (regalo.reservados >= regalo.cantidad) return json({ ok: false, error: '¡Uy! Alguien acaba de reservar este regalo.' });

    SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_RESERVAS).appendRow([
      new Date(), regalo.id, regalo.nombre, nombre, limpiar(body.telefono, 20), limpiar(body.mensaje, 300)
    ]);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: 'Intenta de nuevo en un momento.' });
  } finally {
    lock.releaseLock();
  }
}

function listar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const filas = ss.getSheetByName(HOJA_REGALOS).getDataRange().getValues();
  const head = filas.shift();
  const conteo = {};
  const res = ss.getSheetByName(HOJA_RESERVAS).getDataRange().getValues().slice(1);
  res.forEach(r => { const id = String(r[1]); if (id) conteo[id] = (conteo[id] || 0) + 1; });

  return filas.filter(f => f[0] !== '').map(f => {
    const o = {};
    head.forEach((h, i) => (o[h] = f[i]));
    o.id = String(o.id);
    o.cantidad = Number(o.cantidad) || 1;
    o.reservados = conteo[o.id] || 0;
    return o; // Nunca se envían nombres de quién reservó
  });
}

// Evita inyección de fórmulas en Sheets (=, +, -, @)
function limpiar(v, max) {
  let s = String(v || '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// id, nombre, categoria, cantidad, emoji
const SEMILLA = [
  ['g01', 'Cojín de lactancia', 'Lactancia', 1, '🤍'],
  ['g02', 'Kit de aseo para bebé con lima eléctrica', 'Aseo', 1, '✂️'],
  ['g03', 'Procesador de alimentos', 'Alimentación', 1, '🥕'],
  ['g04', 'Bolso pañalera', 'Paseo', 1, '👜'],
  ['g05', 'Cojín antirreflujo', 'Descanso', 1, '☁️'],
  ['g06', 'Esterilizador de teteros', 'Alimentación', 1, '🍼'],
  ['g07', 'Gimnasio de actividades', 'Juguetes', 1, '🦊'],
  ['g08', 'Bañera plegable', 'Aseo', 1, '🛁']
];
