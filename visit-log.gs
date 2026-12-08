// Google Apps Script for the visit log. Paste this into the sheet's Extensions → Apps Script (see README).
// Anyone can post to the web app, so every value is shortened and kept as plain text, never a formula.
const FIELDS = ['event', 'detail', 'visitor', 'ref', 'referrer', 'device', 'os', 'browser', 'screen', 'language', 'timezone'];

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents) } catch (err) { return ContentService.createTextOutput('bad request') }
  const clean = v => { v = String(v == null ? '' : v).slice(0, 200); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v };
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Visits') || ss.insertSheet('Visits');
  if (!sheet.getLastRow()) sheet.appendRow(['time'].concat(FIELDS));
  sheet.appendRow([new Date()].concat(FIELDS.map(k => clean(d[k]))));
  return ContentService.createTextOutput('ok');
}
