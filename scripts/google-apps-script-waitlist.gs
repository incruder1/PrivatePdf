/**
 * DocZip (doczip.in) — Waitlist → Google Sheet (Web App webhook)
 *
 * HOW TO USE
 * ----------
 * 1. Create a Google Sheet. In row 1, set these headers (exact order helps):
 *    createdAt | email | useCase | source | ip | userAgent | referer
 * 2. Open Extensions → Apps Script. Paste this entire file. Save.
 * 3. Project Settings (gear) → Script properties → Add rows:
 *      WEBHOOK_SECRET = a long random string (e.g. openssl rand -hex 32)
 *      Optional: SPREADSHEET_ID = the ID from your Sheet URL
 *        …/spreadsheets/d/THIS_LONG_ID/edit
 *        Use this if the script is NOT container-bound to the Sheet (standalone project).
 * 4. Deploy → New deployment → Select type: Web app
 *      Execute as: Me
 *      Who has access: Anyone   (required so your server can POST without a Google login)
 *    Authorize when prompted. Copy the Web App URL (ends in /exec).
 * 5. In Vercel (or .env.local):
 *      WAITLIST_WEBHOOK_URL = <that URL>?token=<THE SAME WEBHOOK_SECRET>
 *    Optional (recommended instead of ?token= in URL — avoids secret in deploy logs):
 *      WAITLIST_WEBHOOK_URL = <Web App URL with NO query string>
 *      WAITLIST_WEBHOOK_SECRET = <same WEBHOOK_SECRET>
 *    Your Next.js API sends Authorization: Bearer … when WAITLIST_WEBHOOK_SECRET is set.
 *
 * SECURITY
 * --------
 * Google Apps Script web apps cannot read arbitrary HTTP headers reliably.
 * This script checks the shared secret from:
 *   - query param ?token=…  (e.parameter.token), OR
 *   - JSON body field "webhookSecret" (your API merges this in when WAITLIST_WEBHOOK_SECRET is set)
 *
 * TROUBLESHOOTING
 * ---------------
 * - 403 from Google: usually wrong token / secret mismatch.
 * - "You do not have permission": deploy Web app as "Anyone" and re-authorize.
 * - Wrong sheet: set SHEET_NAME below to the tab name, or run from the Sheet's script editor.
 */

/** Tab name. Leave "" to use the spreadsheet's active (first) sheet. */
var SHEET_NAME = "";

/**
 * POST handler — called by your Vercel /api/waitlist route.
 */
function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var expected = props.getProperty("WEBHOOK_SECRET");
  if (!expected) {
    return jsonOut({ ok: false, error: "WEBHOOK_SECRET not set in Script properties" });
  }

  var token = e.parameter && e.parameter.token ? String(e.parameter.token) : "";
  var bodySecret = "";

  if (!e.postData || !e.postData.contents) {
    return jsonOut({ ok: false, error: "Empty body" });
  }

  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonOut({ ok: false, error: "Invalid JSON" });
  }

  if (data && typeof data.webhookSecret === "string") {
    bodySecret = data.webhookSecret;
  }

  var authorized = token === expected || bodySecret === expected;
  if (!authorized) {
    return jsonOut({ ok: false, error: "Unauthorized" });
  }

  var email = String((data && data.email) || "")
    .trim()
    .toLowerCase();
  if (!email || !isValidEmail_(email)) {
    return jsonOut({ ok: false, error: "Invalid email" });
  }

  var sheet = getTargetSheet_();
  ensureHeaderRow_(sheet);

  var row = [
    data.createdAt || new Date().toISOString(),
    email,
    data.useCase != null ? String(data.useCase) : "",
    data.source != null ? String(data.source) : "",
    data.ip != null ? String(data.ip) : "",
    data.userAgent != null ? String(data.userAgent) : "",
    data.referer != null ? String(data.referer) : "",
  ];

  sheet.appendRow(row);
  return jsonOut({ ok: true, stored: true });
}

/** Optional: browser GET test — open URL with ?token=SECRET in browser */
function doGet(e) {
  var props = PropertiesService.getScriptProperties();
  var expected = props.getProperty("WEBHOOK_SECRET");
  var token = e.parameter && e.parameter.token ? String(e.parameter.token) : "";
  if (!expected || token !== expected) {
    return jsonOut({ ok: false, error: "Unauthorized" });
  }
  return jsonOut({ ok: true, service: "doczip-waitlist-sheet" });
}

// --- helpers ---

function getTargetSheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty("SPREADSHEET_ID");
  var ss = null;
  if (id && String(id).trim()) {
    ss = SpreadsheetApp.openById(String(id).trim());
  } else {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  if (!ss) {
    throw new Error(
      "No spreadsheet: set Script property SPREADSHEET_ID to your Sheet ID, OR open Extensions → Apps Script from inside the Sheet so this project is bound to it."
    );
  }
  if (SHEET_NAME) {
    var sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) {
      throw new Error('Sheet tab not found: "' + SHEET_NAME + '"');
    }
    return sh;
  }
  return ss.getActiveSheet();
}

function ensureHeaderRow_(sheet) {
  var first = sheet.getRange(1, 1, 1, 7).getValues()[0];
  var empty =
    !first[0] && !first[1] && !first[2] && !first[3] && !first[4] && !first[5] && !first[6];
  if (empty) {
    sheet.appendRow([
      "createdAt",
      "email",
      "useCase",
      "source",
      "ip",
      "userAgent",
      "referer",
    ]);
  }
}

function isValidEmail_(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
