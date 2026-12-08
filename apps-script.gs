// Backend for the office-location form. Answers are kept in the Google Sheet this script belongs to.
// The public GET only returns rounded coordinates and the postcode area: never names.
const SHEET = 'Responses';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(['Timestamp', 'Name', 'Postcode', 'City', 'Country', 'Lat', 'Lon', 'Place']);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const points = rows
    .filter(r => r[5] !== '' && r[6] !== '')
    .map(r => ({ lat: Number(r[5]), lon: Number(r[6]), place: String(r[7] || '') }));
  return json_({ ok: true, points });
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const lat = Number(d.lat), lon = Number(d.lon);
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new Error('Bad coordinates');
    const clip = (s, n) => String(s || '').slice(0, n);
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet_().appendRow([new Date(), clip(d.name, 100), clip(d.postcode, 20), clip(d.city, 100),
        clip(d.country, 60), Math.round(lat * 1e4) / 1e4, Math.round(lon * 1e4) / 1e4, clip(d.place, 120)]);
    } finally { lock.releaseLock(); }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}
