// Private GTD planner storage for iasy.site/gtd2.
// 1. Paste this into a new Google Sheet: Extensions > Apps Script, replacing what is there, and save.
// 2. Project Settings (gear) > Script properties > add a property named PASSWORD, with your password as the value.
//    Never write the password in this file: the website's code is public.
// 3. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
//    The page needs that access to reach the script; the script itself asks for the password every time.

const PLANNER = "Planner";
const BACKUPS = "Backups";
const KEEP_BACKUPS = 30;
const CELL = 40000; // a cell holds at most 50,000 characters
const MIN_PASSWORD = 12;
const MAX_WRONG = 20; // wrong passwords allowed in any ten minutes

function doPost(e) {
  let lock = null;
  try {
    const ask = JSON.parse(e.postData.contents);
    const refused = checkPassword_(ask.password);
    if (refused) return json_({ ok: false, error: refused });

    lock = LockService.getScriptLock();
    if (!lock.tryLock(15000)) {
      lock = null;
      return json_({ ok: false, error: "busy" });
    }
    const now = read_();

    if (ask.action === "load") {
      if (ask.rev === now.rev) return json_({ ok: true, rev: now.rev, unchanged: true });
      return json_({ ok: true, rev: now.rev, data: now.data });
    }

    if (typeof ask.data !== "string" || !Array.isArray(JSON.parse(ask.data).tasks)) return json_({ ok: false, error: "bad_data" });

    // Keeps a version that was not chosen after two devices changed the planner
    if (ask.action === "backup") {
      backup_(ask.data);
      return json_({ ok: true, rev: now.rev });
    }

    if (ask.action === "save") {
      if (ask.rev !== now.rev) return json_({ ok: false, error: "conflict", rev: now.rev, data: now.data });
      if (now.data && (ask.keepOld || day_(now.savedAt) !== day_(Date.now()))) backup_(now.data);
      write_(now.rev + 1, ask.data);
      return json_({ ok: true, rev: now.rev + 1 });
    }
    return json_({ ok: false, error: "unknown_action" });
  } catch (err) {
    return json_({ ok: false, error: "server_error" });
  } finally {
    if (lock) lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, message: "The private planner script is live." });
}

function checkPassword_(given) {
  const real = (PropertiesService.getScriptProperties().getProperty("PASSWORD") || "").trim();
  if (real.length < MIN_PASSWORD) return "not_set_up";
  const cache = CacheService.getScriptCache();
  const wrong = Number(cache.get("wrong")) || 0;
  if (wrong >= MAX_WRONG) return "too_many_tries";
  if (typeof given === "string" && given === real) return "";
  cache.put("wrong", String(wrong + 1), 600);
  Utilities.sleep(1000);
  return "wrong_password";
}

// The planner is one long text, split over the cells of column A. Every piece starts with "|" so that Google Sheets
// never reads it as a formula or a number.
function pieces_(text) {
  const plain = text.replace(/[^\x20-\x7e]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  const out = [];
  for (let i = 0; i < plain.length; i += CELL) out.push("|" + plain.slice(i, i + CELL));
  return out;
}

function sheet_(name) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  return book.getSheetByName(name) || book.insertSheet(name);
}

function read_() {
  const sheet = sheet_(PLANNER);
  const first = String(sheet.getRange(1, 1).getValue());
  if (!first) return { rev: 0, savedAt: 0, data: "" };
  const about = JSON.parse(first.slice(1));
  const cells = sheet.getRange(2, 1, about.pieces, 1).getValues();
  return { rev: about.rev, savedAt: about.savedAt, data: cells.map((row) => String(row[0]).slice(1)).join("") };
}

function write_(rev, text) {
  const sheet = sheet_(PLANNER);
  const parts = pieces_(text);
  const rows = [["|" + JSON.stringify({ rev: rev, savedAt: Date.now(), pieces: parts.length })]].concat(parts.map((p) => [p]));
  if (sheet.getMaxRows() < rows.length) sheet.insertRowsAfter(sheet.getMaxRows(), rows.length - sheet.getMaxRows());
  const used = sheet.getLastRow();
  sheet.getRange(1, 1, rows.length, 1).setNumberFormat("@").setValues(rows);
  if (used > rows.length) sheet.getRange(rows.length + 1, 1, used - rows.length, 1).clearContent();
}

function backup_(text) {
  const sheet = sheet_(BACKUPS);
  const row = ["|" + new Date().toISOString()].concat(pieces_(text));
  if (sheet.getMaxColumns() < row.length) sheet.insertColumnsAfter(sheet.getMaxColumns(), row.length - sheet.getMaxColumns());
  sheet.appendRow(row);
  if (sheet.getLastRow() > KEEP_BACKUPS) sheet.deleteRows(1, sheet.getLastRow() - KEEP_BACKUPS);
}

function day_(time) {
  return Utilities.formatDate(new Date(time), Session.getScriptTimeZone(), "yyyy-MM-dd");
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
