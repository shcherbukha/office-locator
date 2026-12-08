// Backend for the office-location form. Answers are kept in the Google Sheet this script belongs to.
// The public GET only returns rounded coordinates and the postcode area: never names.
const SHEET = 'Responses';

// Works bound to a Sheet (Extensions → Apps Script) or as a standalone project
// at script.google.com: there it creates "Office locator responses" in your Drive on first use.
function book_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create('Office locator responses');
  props.setProperty('SHEET_ID', ss.getId());
  return ss;
}

// Run this once from the editor: it creates the sheet and asks for permission.
function setup() {
  const ss = book_();
  sheet_();
  Logger.log('Responses go to: ' + ss.getUrl());
}

function sheet_() {
  const ss = book_();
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
