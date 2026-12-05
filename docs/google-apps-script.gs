// Paste this inside Google Sheet: Extensions -> Apps Script
// Sheet ID: 1dHUn884__C-k1mKZI59u0wxL4u5R4jGWx1kWIu5daXM
// Deploy -> New deployment -> Type: Web app -> Execute as: Me -> Who has access: Anyone
// Copy the Web App URL into Hostinger environment variable: GOOGLE_SHEETS_WEBHOOK_URL

var HEADERS = [
  'Timestamp (IST)',
  'Name',
  'Mobile Number',
  'Request',
  'Next Step',
  'Form Source',
  'Page URL',
  'GCLID',
  'UTM Source',
  'UTM Medium',
  'UTM Campaign',
  'UTM Term',
  'UTM Content',
];

function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Sheet1') || ss.getSheets()[0];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  sheet.appendRow([
    data.timestamp || new Date().toISOString(),
    data.name || '',
    data.phone || '',
    data.topic || '',
    data.nextStep || '',
    data.formSource || '',
    data.pageUrl || '',
    data.gclid || '',
    data.utm_source || '',
    data.utm_medium || '',
    data.utm_campaign || '',
    data.utm_term || '',
    data.utm_content || '',
  ]);

  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
    ContentService.MimeType.JSON
  );
}
