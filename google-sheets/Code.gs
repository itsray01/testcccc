/**
 * Seah Yi & Charlene Wedding — Live Google Sheets Sync (Apps Script Web App)
 *
 * Keeps two cleanly formatted tabs in your Google Sheet:
 *   1. "RSVPs & Seating" — Every guest who RSVP'd, status, dietary, table, contact, notes
 *   2. "Table Summary"   — All 18 Andaz Glasshouse tables (VIP1-2, Long 3 & 11, Round 4-18)
 *
 * Setup (takes ~60 seconds, 100% free forever):
 *   1. Open https://sheets.new and name it "Seah Yi & Charlene — Wedding RSVPs"
 *   2. Click Extensions -> Apps Script
 *   3. Delete the placeholder code, paste this entire file, and click Save
 *   4. Click Deploy -> New deployment -> Type: Web app
 *      - Execute as: Me
 *      - Who has access: Anyone
 *   5. Click Deploy, authorize once, and copy the Web App URL (/exec)
 *   6. Paste that URL into GOOGLE_SHEETS_WEBHOOK_URL in supabase-config.js
 */

const RSVP_SHEET_NAME = "RSVPs & Seating";
const SUMMARY_SHEET_NAME = "Table Summary";

const RSVP_HEADERS = [
  "RSVP Date (SGT)",
  "Party / Group",
  "Guest Name",
  "Status",
  "Dietary",
  "Glasshouse Table",
  "Table Label",
  "Contact",
  "Notes",
];

const SUMMARY_HEADERS = [
  "Table",
  "Table Label",
  "Seated",
  "Capacity",
  "Remaining",
  "Dietary Breakdown",
  "Seated Guests",
];

function getOrCreateSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    styleHeaderRow_(sheet, headers.length);
  }
  return sheet;
}

function styleHeaderRow_(sheet, colCount) {
  const headerRange = sheet.getRange(1, 1, 1, colCount);
  headerRange
    .setBackground("#3a4430")
    .setFontColor("#ffffff")
    .setFontWeight("bold")
    .setVerticalAlignment("middle")
    .setHorizontalAlignment("left");
  sheet.setRowHeight(1, 32);
  sheet.setFrozenRows(1);
}

function formatSgtTimestamp_(isoStr) {
  try {
    const d = isoStr ? new Date(isoStr) : new Date();
    return Utilities.formatDate(d, "Asia/Singapore", "dd MMM yyyy, h:mm a");
  } catch (e) {
    return String(isoStr || "");
  }
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet() {
  return jsonOut_({
    ok: true,
    service: "Seah Yi & Charlene Wedding Google Sheets Sync",
  });
}

function styleDietaryColumn_(sheet, rowCount, colIndex, rows, startRow) {
  if (!rowCount) return;
  const firstRow = startRow || 2;
  const range = sheet.getRange(firstRow, colIndex, rowCount, 1);
  const weights = [];
  const colors = [];
  const bgs = [];
  for (let i = 0; i < rowCount; i++) {
    const val = String((rows[i] && rows[i][colIndex - 1]) || "").trim();
    const isSpecial = Boolean(val && val.toLowerCase() !== "standard" && val !== "—");
    weights.push([isSpecial ? "bold" : "normal"]);
    colors.push([isSpecial ? "#7a4224" : "#272c21"]);
    bgs.push([isSpecial ? "#fdf2ea" : null]);
  }
  range.setFontWeights(weights).setFontColors(colors).setBackgrounds(bgs);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const raw = (e && e.postData && e.postData.contents) || "{}";
    const data = JSON.parse(raw);
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // Remove default empty "Sheet1" if we create our formatted tabs
    const rsvpSheet = getOrCreateSheet_(ss, RSVP_SHEET_NAME, RSVP_HEADERS);

    if (data.mode === "full_sync" && Array.isArray(data.rsvpRows)) {
      // Rewrite RSVPs & Seating cleanly from live Supabase data
      rsvpSheet.clearContents();
      const allRsvpRows = [RSVP_HEADERS].concat(data.rsvpRows);
      rsvpSheet
        .getRange(1, 1, allRsvpRows.length, RSVP_HEADERS.length)
        .setValues(allRsvpRows);
      styleHeaderRow_(rsvpSheet, RSVP_HEADERS.length);
      styleDietaryColumn_(rsvpSheet, data.rsvpRows.length, 5, data.rsvpRows);

      // Rewrite Table Summary tab for Andaz Singapore
      if (Array.isArray(data.tableRows)) {
        const summarySheet = getOrCreateSheet_(ss, SUMMARY_SHEET_NAME, SUMMARY_HEADERS);
        summarySheet.clearContents();
        const allSummaryRows = [SUMMARY_HEADERS].concat(data.tableRows);
        summarySheet
          .getRange(1, 1, allSummaryRows.length, SUMMARY_HEADERS.length)
          .setValues(allSummaryRows);
        styleHeaderRow_(summarySheet, SUMMARY_HEADERS.length);
        styleDietaryColumn_(summarySheet, data.tableRows.length, 6, data.tableRows);
        summarySheet.autoResizeColumns(1, SUMMARY_HEADERS.length);
      }

      rsvpSheet.autoResizeColumns(1, RSVP_HEADERS.length);

      const defaultSheet = ss.getSheetByName("Sheet1");
      if (defaultSheet && defaultSheet.getLastRow() === 0 && ss.getSheets().length > 1) {
        ss.deleteSheet(defaultSheet);
      }

      return jsonOut_({
        ok: true,
        mode: "full_sync",
        syncedGuests: data.rsvpRows.length,
        sheetUrl: ss.getUrl(),
      });
    }

    // Default: append individual guest rows from a live website RSVP submission
    const guests = Array.isArray(data.guests) ? data.guests : [];
    const when = formatSgtTimestamp_(data.submittedAt);
    const groupName = data.groupName || "";
    const status = data.attending ? "Attending" : "Declined";
    const contact = data.contact || "";
    const notes = data.notes || "";

    const rowsToAppend = guests.length
      ? guests.map(function (g) {
          return [
            when,
            groupName,
            g.full_name || "",
            status,
            g.dietaryLabel || g.dietary || "Standard",
            data.attending ? "Unseated" : "Declined",
            "",
            contact,
            notes,
          ];
        })
      : [
          [
            when,
            groupName,
            groupName,
            status,
            "Standard",
            data.attending ? "Unseated" : "Declined",
            "",
            contact,
            notes,
          ],
        ];

    const startRow = rsvpSheet.getLastRow() + 1;
    rsvpSheet
      .getRange(startRow, 1, rowsToAppend.length, RSVP_HEADERS.length)
      .setValues(rowsToAppend);
    styleDietaryColumn_(rsvpSheet, rowsToAppend.length, 5, rowsToAppend, startRow);

    return jsonOut_({
      ok: true,
      mode: "append_rsvp",
      appended: rowsToAppend.length,
    });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}
