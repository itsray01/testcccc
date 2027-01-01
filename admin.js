/* ==========================================================================
   Seah Yi & Charlene — Couple Guest Tracker & Glasshouse Seating Chart
   Supabase Free Tier + Instant Interactive Demo & Local RSVP Sync
   ========================================================================== */

(function () {
  "use strict";

  const CONFIG = window.WEDDING_CONFIG || {};
  const SUPABASE_URL = (CONFIG.SUPABASE_URL || "").replace(/\/+$/, "");
  const SUPABASE_ANON_KEY = CONFIG.SUPABASE_ANON_KEY || "";
  const IS_SUPABASE_LIVE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

  const LOCAL_GROUPS_KEY = "seahyi_charlene_groups_v4";
  const LOCAL_LABELS_KEY = "seahyi_charlene_table_labels_v2";
  const SESSION_KEY = "seahyi_charlene_admin_session_v3";
  const SHEETS_WEBHOOK_KEY = "seahyi_charlene_sheets_webhook_v1";
  const SHEETS_URL_KEY = "seahyi_charlene_sheets_url_v1";

  // Exact Andaz by Hyatt — The Glasshouse (Level 3) 20-Table Layout (240 pax total; Tables VIP1–VIP2, 3–20; Long Tables 11 & 12; Live Band top-left)
  const GLASSHOUSE_TABLES = [
    { id: "VIP1", name: "VIP1", display: "Table VIP1", type: "vip", capacity: 10, x: 62.7, y: 35.4 },
    { id: "VIP2", name: "VIP2", display: "Table VIP2", type: "vip", capacity: 10, x: 40.5, y: 35.4 },
    { id: "11", name: "11", display: "Long Table 11", type: "long", capacity: 30, x: 40.8, y: 65.2 },
    { id: "12", name: "12", display: "Long Table 12", type: "long", capacity: 30, x: 61.9, y: 65.2 },
    { id: "3", name: "3", display: "Table 3", type: "round", capacity: 10, x: 11.3, y: 60.8 },
    { id: "4", name: "4", display: "Table 4", type: "round", capacity: 10, x: 11.3, y: 47.0 },
    { id: "5", name: "5", display: "Table 5", type: "round", capacity: 10, x: 11.7, y: 24.4 },
    { id: "6", name: "6", display: "Table 6", type: "round", capacity: 10, x: 25.8, y: 32.3 },
    { id: "7", name: "7", display: "Table 7", type: "round", capacity: 10, x: 26.3, y: 45.3 },
    { id: "8", name: "8", display: "Table 8", type: "round", capacity: 10, x: 26.3, y: 57.8 },
    { id: "9", name: "9", display: "Table 9", type: "round", capacity: 10, x: 26.3, y: 70.6 },
    { id: "10", name: "10", display: "Table 10", type: "round", capacity: 10, x: 26.8, y: 83.0 },
    { id: "13", name: "13", display: "Table 13", type: "round", capacity: 10, x: 76.4, y: 83.0 },
    { id: "14", name: "14", display: "Table 14", type: "round", capacity: 10, x: 76.4, y: 70.6 },
    { id: "15", name: "15", display: "Table 15", type: "round", capacity: 10, x: 76.4, y: 57.8 },
    { id: "16", name: "16", display: "Table 16", type: "round", capacity: 10, x: 76.4, y: 45.3 },
    { id: "17", name: "17", display: "Table 17", type: "round", capacity: 10, x: 76.8, y: 32.3 },
    { id: "18", name: "18", display: "Table 18", type: "round", capacity: 10, x: 89.6, y: 24.4 },
    { id: "19", name: "19", display: "Table 19", type: "round", capacity: 10, x: 89.4, y: 47.0 },
    { id: "20", name: "20", display: "Table 20", type: "round", capacity: 10, x: 89.4, y: 60.8 },
  ];

  const DIETARY_LABELS = {
    none: "Standard",
    vegetarian: "Vegetarian",
    halal: "Halal / No Pork",
    seafood: "Seafood Allergy",
    kids: "Kids Meal / Baby Chair",
    allergy: "Allergy",
    other: "Special Diet",
  };

  function getDefaultTableLabels() {
    return {
      VIP1: "",
      VIP2: "",
    };
  }

  // Made-up sample data for local demo mode. Visitors can download this file,
  // so never put real guests here.
  function createInitialGroups() {
    return [
      {
        id: "grp-demo-1",
        group_name: "Demo Family",
        primary_contact: "",
        attending: true,
        notes: "Sample party",
        created_at: "2026-12-09T06:00:00Z",
        guests: [
          { id: "g-demo-1", full_name: "Sample Guest One", is_primary: true, dietary: "none", table_id: null },
          { id: "g-demo-2", full_name: "Sample Guest Two", is_primary: false, dietary: "vegetarian", table_id: null },
          { id: "g-demo-3", full_name: "Sample Child", is_primary: false, dietary: "kids", table_id: null },
        ],
      },
      {
        id: "grp-demo-2",
        group_name: "Demo Friends",
        primary_contact: "",
        attending: true,
        notes: "Sample party",
        created_at: "2026-12-09T06:05:00Z",
        guests: [
          { id: "g-demo-4", full_name: "Sample Friend One", is_primary: true, dietary: "none", table_id: null },
          { id: "g-demo-5", full_name: "Sample Friend Two", is_primary: false, dietary: "halal", table_id: null },
        ],
      },
    ];
  }

  // State
  const SETTING_SEAT_FINDER_KEY = "__setting_seat_finder_live";
  const CHECKIN_PREFIX = "__checkin_";
  const LOCAL_CHECKINS_KEY = "seahyi_charlene_checkins_v1";
  const LOCAL_SEAT_FINDER_KEY = "seahyi_charlene_seat_finder_live_v1";

  let groups = [];
  let tableLabels = {};
  let checkins = {}; // { [guestId]: ISO timestamp string }
  let seatFinderLive = true;
  let selectedTableId = "VIP2";
  let activeView = "seating"; // "seating" | "tracker" | "checkin"
  let partyFilter = "unseated"; // "unseated" | "all" | "seated"
  let partySearch = "";
  let trackerFilter = "all"; // "all" | "attending" | "declined" | "unseated" | "dietary"
  let trackerMode = "grouped"; // "grouped" | "flat"
  let trackerSearch = "";
  let checkinFilter = "all"; // "all" | "pending" | "arrived"
  let checkinSearch = "";
  let dragPayload = null; // { kind: "group" | "guest", groupId, guestId }
  let toastTimer = null;
  let autoRefreshTimer = null;
  let editingGroupId = null;

  // DOM References
  const adminGate = document.getElementById("admin-gate");
  const adminApp = document.getElementById("admin-app");
  const gateForm = document.getElementById("gate-form");
  const gateEmailInput = document.getElementById("gate-email");
  const gatePasscodeInput = document.getElementById("gate-passcode");
  const gateSubmitBtn = document.getElementById("gate-submit-btn");
  const gateError = document.getElementById("gate-error");
  const lockAdminBtn = document.getElementById("lock-admin-btn");
  const rsvpTabCountEl = document.getElementById("rsvp-tab-count");
  const checkinTabCountEl = document.getElementById("checkin-tab-count");

  const dbStatusBtn = document.getElementById("db-status-btn");
  const dbStatusLabel = document.getElementById("db-status-label");
  const seatFinderToggleBtn = document.getElementById("seat-finder-toggle-btn");
  const seatFinderToggleLabel = document.getElementById("seat-finder-toggle-label");
  const refreshDataBtn = document.getElementById("refresh-data-btn");
  const googleSheetBtn = document.getElementById("google-sheet-btn");
  const banquetSheetBtn = document.getElementById("banquet-sheet-btn");
  const resetDemoBtn = document.getElementById("reset-demo-btn");
  const exportCsvBtn = document.getElementById("export-csv-btn");
  const addPartyBtn = document.getElementById("add-party-btn");

  const viewSeating = document.getElementById("view-seating");
  const viewTracker = document.getElementById("view-tracker");
  const viewCheckin = document.getElementById("view-checkin");
  const partySearchInput = document.getElementById("party-search");
  const partyListEl = document.getElementById("party-list");
  const partyPanelCountEl = document.getElementById("party-panel-count");

  const floorplanTablesLayer = document.getElementById("floorplan-tables-layer");
  const inspectorTypeEl = document.getElementById("inspector-type");
  const inspectorTitleEl = document.getElementById("inspector-title");
  const inspectorCapacityEl = document.getElementById("inspector-capacity");
  const tableNicknameInput = document.getElementById("table-nickname-input");
  const inspectorMeterFill = document.getElementById("inspector-meter-fill");
  const inspectorDietaryEl = document.getElementById("inspector-dietary");
  const inspectorGuestListEl = document.getElementById("inspector-guest-list");
  const unseatTableBtn = document.getElementById("unseat-table-btn");

  const trackerSearchInput = document.getElementById("tracker-search");
  const trackerContentEl = document.getElementById("tracker-content");

  const checkinSearchInput = document.getElementById("checkin-search");
  const checkinListEl = document.getElementById("checkin-list");
  const checkinArrivedCountEl = document.getElementById("checkin-arrived-count");
  const checkinTotalCountEl = document.getElementById("checkin-total-count");
  const checkinPctLabelEl = document.getElementById("checkin-pct-label");
  const checkinBarFillEl = document.getElementById("checkin-bar-fill");

  const addPartyModal = document.getElementById("add-party-modal");
  const addPartyEyebrow = document.getElementById("add-party-eyebrow");
  const addPartyTitle = document.getElementById("add-party-title");
  const addPartySubmitBtn = document.getElementById("add-party-submit-btn");
  const mpTableLabel = document.getElementById("mp-table-label");
  const addPartyForm = document.getElementById("add-party-form");
  const mpGroupName = document.getElementById("mp-group-name");
  const mpContact = document.getElementById("mp-contact");
  const mpStatus = document.getElementById("mp-status");
  const mpTable = document.getElementById("mp-table");
  const mpGuestRows = document.getElementById("mp-guest-rows");
  const mpAddGuestRowBtn = document.getElementById("mp-add-guest-row");
  const mpNotes = document.getElementById("mp-notes");

  const supabaseModal = document.getElementById("supabase-modal");
  const supabaseStatusCopy = document.getElementById("supabase-status-copy");
  const sheetsModal = document.getElementById("sheets-modal");
  const banquetSheetModal = document.getElementById("banquet-sheet-modal");
  const banquetSheetBody = document.getElementById("banquet-sheet-body");
  const printBanquetBtn = document.getElementById("print-banquet-btn");
  const kpiDietaryCard = document.getElementById("kpi-dietary-card");
  const kpiAttendingCard = document.getElementById("kpi-attending-card");
  const kpiSeatedCard = document.getElementById("kpi-seated-card");
  const kpiUnseatedCard = document.getElementById("kpi-unseated-card");
  const kpiGroupsCard = document.getElementById("kpi-groups-card");
  const kpiDeclinedCard = document.getElementById("kpi-declined-card");
  const dietaryModal = document.getElementById("dietary-modal");
  const dietaryModalCount = document.getElementById("dietary-modal-count");
  const dietaryModalFilters = document.getElementById("dietary-modal-filters");
  const dietaryModalBody = document.getElementById("dietary-modal-body");
  const dietaryOpenBanquetBtn = document.getElementById("dietary-open-banquet-btn");
  let activeDietaryFilter = "all";

  const floorplanHoverTip = document.getElementById("floorplan-hover-tip");
  const swapPersonModal = document.getElementById("swap-person-modal");
  const swapModalSource = document.getElementById("swap-modal-source");
  const swapModalSearch = document.getElementById("swap-modal-search");
  const swapModalList = document.getElementById("swap-modal-list");
  let swapSourceGuestId = null;

  const viewWishes = document.getElementById("view-wishes");
  const wishesTabCountEl = document.getElementById("wishes-tab-count");
  const wishesAdminListEl = document.getElementById("wishes-admin-list");
  const wishesAdminSearchInput = document.getElementById("wishes-admin-search");
  const SETTING_HIDDEN_WISHES_KEY = "__hidden_wishes_v1";
  const DEFAULT_HIDDEN_WISH_IDS = [
    "35804b79-ac3f-4e1e-92dd-9972e0bc361c",
    "d8c0f92a-e529-45df-b599-8d24f26f5d37",
    "a4a88917-17eb-487f-a09d-18cfb69aa60e",
  ];
  let adminWishes = [];
  let hiddenWishIds = new Set(DEFAULT_HIDDEN_WISH_IDS);
  let wishesFilter = "visible";
  let wishesSearch = "";
  let partySideFilter = "all";
  let trackerSideFilter = "all";
  const copySheetsBtn = document.getElementById("copy-sheets-btn");
  const modalExportPdfBtn = document.getElementById("modal-export-pdf-btn");
  const modalExportExcelBtn = document.getElementById("modal-export-excel-btn");
  const modalExportCsvBtn = document.getElementById("modal-export-csv-btn");
  const openSheetLink = document.getElementById("open-sheet-link");
  const sheetsSyncForm = document.getElementById("sheets-sync-form");
  const sheetsWebhookInput = document.getElementById("sheets-webhook-input");
  const sheetsUrlInput = document.getElementById("sheets-url-input");
  const syncSheetsBtn = document.getElementById("sync-sheets-btn");
  const adminToast = document.getElementById("admin-toast");

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatSgtDate(isoStr) {
    if (!isoStr) return "—";
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return "—";
      return d.toLocaleString("en-SG", {
        timeZone: "Asia/Singapore",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } catch (e) {
      return "—";
    }
  }

  let activeToastUndo = null;

  function showToast(msg, undoAction) {
    if (!adminToast) return;
    activeToastUndo = typeof undoAction === "function" ? undoAction : null;
    adminToast.innerHTML = "";
    const span = document.createElement("span");
    span.textContent = msg;
    adminToast.appendChild(span);
    if (activeToastUndo) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast-undo-btn";
      btn.textContent = "Undo";
      btn.addEventListener("click", function () {
        const fn = activeToastUndo;
        activeToastUndo = null;
        adminToast.hidden = true;
        clearTimeout(toastTimer);
        if (fn) fn();
      });
      adminToast.appendChild(btn);
    }
    adminToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      adminToast.hidden = true;
      activeToastUndo = null;
    }, activeToastUndo ? 6000 : 2800);
  }

  function makeId(prefix) {
    return (prefix || "id") + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  // --------------------------------------------------------------------------
  // Supabase PostgREST Helpers (zero SDK dependencies)
  // --------------------------------------------------------------------------
  // --------------------------------------------------------------------------
  // Admin login (Supabase Auth). The database itself checks this login on every
  // request, so getting past the login screen alone reveals nothing.
  // --------------------------------------------------------------------------
  let authSession = null;
  let refreshInFlight = null;

  function storeSession(session) {
    authSession = session;
    try {
      if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {
      // ignore: the login then just lasts until the page is reloaded
    }
  }

  function authFetch(path, body, token) {
    const headers = { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    return fetch(SUPABASE_URL + "/auth/v1/" + path, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(body || {}),
    });
  }

  async function requestSession(grantType, body) {
    const res = await authFetch("token?grant_type=" + grantType, body);
    if (!res.ok) {
      const err = new Error("Login failed (" + res.status + ")");
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
    };
  }

  // Parallel requests share one refresh, because a refresh token works only once.
  function refreshSession() {
    if (!refreshInFlight) {
      refreshInFlight = requestSession("refresh_token", {
        refresh_token: authSession && authSession.refresh_token,
      })
        .then(storeSession)
        .catch(function (err) {
          // Offline or a server hiccup: stay logged in and let the next call retry
          if (err.status >= 400 && err.status < 500 && err.status !== 429) {
            lockAdmin("Your login has expired. Please log in again.");
          }
          throw err;
        })
        .finally(function () {
          refreshInFlight = null;
        });
    }
    return refreshInFlight;
  }

  async function supabaseFetch(path, options) {
    const opts = options || {};
    if (!authSession) throw new Error("Not logged in");
    if (authSession.expires_at - Date.now() < 60000) await refreshSession();

    function send() {
      return fetch(SUPABASE_URL + "/rest/v1/" + path, {
        method: opts.method || "GET",
        headers: Object.assign(
          {
            apikey: SUPABASE_ANON_KEY,
            Authorization: "Bearer " + authSession.access_token,
            "Content-Type": "application/json",
          },
          opts.headers || {}
        ),
        body: opts.body ? JSON.stringify(opts.body) : undefined,
      });
    }

    let res = await send();
    if (res.status === 401 && authSession) {
      await refreshSession();
      res = await send();
    }
    if (!res.ok) {
      const txt = await res.text();
      throw new Error("Supabase error (" + res.status + "): " + txt);
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  function loadLocalData() {
    const SEEDED_KEY = "seahyi_charlene_seeded_v4";
    try {
      const rawGroups = localStorage.getItem(LOCAL_GROUPS_KEY);
      const hasSeeded = localStorage.getItem(SEEDED_KEY) === "1";
      const parsed = rawGroups ? JSON.parse(rawGroups) : [];
      const existing = Array.isArray(parsed) ? parsed : [];

      if (!hasSeeded) {
        const initial = createInitialGroups();
        const existingIds = new Set(
          existing.map(function (g) {
            return g && g.id;
          })
        );
        groups = existing.concat(
          initial.filter(function (d) {
            return !existingIds.has(d.id);
          })
        );
        localStorage.setItem(SEEDED_KEY, "1");
        saveLocalData();
      } else if (existing.length) {
        groups = existing;
      } else {
        groups = createInitialGroups();
        saveLocalData();
      }
    } catch (e) {
      groups = createInitialGroups();
    }

    try {
      const rawLabels = localStorage.getItem(LOCAL_LABELS_KEY);
      tableLabels = rawLabels ? JSON.parse(rawLabels) : getDefaultTableLabels();
    } catch (e) {
      tableLabels = getDefaultTableLabels();
    }
  }

  function saveLocalData() {
    try {
      localStorage.setItem(LOCAL_GROUPS_KEY, JSON.stringify(groups));
      localStorage.setItem(LOCAL_LABELS_KEY, JSON.stringify(tableLabels));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  // Stays false until real data has loaded, so a failed load can't overwrite the Sheet
  let hasLoadedLiveData = false;
  let sheetsSyncKey = "";

  async function loadSheetsSyncKey() {
    try {
      const rows = await supabaseFetch("admin_secrets?select=value&key=eq.sheets_sync_key");
      sheetsSyncKey = (rows && rows[0] && rows[0].value) || "";
    } catch (e) {
      sheetsSyncKey = "";
    }
  }

  async function loadAllData() {
    if (!IS_SUPABASE_LIVE) {
      loadLocalData();
      renderAll();
      return;
    }

    try {
      const [dbGroups, dbGuests, dbLabels] = await Promise.all([
        supabaseFetch("rsvp_groups?select=*&order=created_at.desc"),
        supabaseFetch("rsvp_guests?select=*&order=created_at.asc"),
        supabaseFetch("table_labels?select=*"),
      ]);

      if (!authSession) return; // logged out while loading

      const guestsByGroup = {};
      (dbGuests || []).forEach(function (g) {
        if (!guestsByGroup[g.group_id]) guestsByGroup[g.group_id] = [];
        guestsByGroup[g.group_id].push(g);
      });

      groups = (dbGroups || []).map(function (grp) {
        return Object.assign({}, grp, {
          guests: guestsByGroup[grp.id] || [],
        });
      });

      tableLabels = getDefaultTableLabels();
      checkins = {};
      seatFinderLive = true;
      hiddenWishIds = new Set(DEFAULT_HIDDEN_WISH_IDS);
      (dbLabels || []).forEach(function (row) {
        if (!row || !row.table_id) return;
        if (row.table_id === SETTING_SEAT_FINDER_KEY) {
          seatFinderLive = String(row.label || "true").toLowerCase() !== "false";
        } else if (row.table_id === SETTING_HIDDEN_WISHES_KEY) {
          try {
            const arr = JSON.parse(row.label || "[]");
            if (Array.isArray(arr)) {
              hiddenWishIds = new Set(DEFAULT_HIDDEN_WISH_IDS.concat(arr.map(String)));
            }
          } catch (e) {
            // ignore malformed json
          }
        } else if (row.table_id.startsWith(CHECKIN_PREFIX)) {
          const gId = row.table_id.slice(CHECKIN_PREFIX.length);
          if (row.label) checkins[gId] = row.label;
        } else if (!row.table_id.startsWith("__")) {
          tableLabels[row.table_id] = row.label || "";
        }
      });

      try {
        const dbWishes = await supabaseFetch("wishes?select=*&order=created_at.desc&limit=200");
        if (Array.isArray(dbWishes) && authSession) {
          adminWishes = dbWishes;
        }
      } catch (wErr) {
        // non-blocking
      }
      hasLoadedLiveData = true;
    } catch (err) {
      // Keep whatever is on screen rather than swapping in sample data
      if (authSession) showToast("Could not reach the database. Will keep trying.");
      return;
    }

    renderAll();
  }

  // --------------------------------------------------------------------------
  // Helpers for Tables & Seating Counts
  // --------------------------------------------------------------------------
  function getTableMeta(tableId) {
    return GLASSHOUSE_TABLES.find(function (tb) {
      return tb.id === tableId;
    });
  }

  function getAllAttendingGuests() {
    const out = [];
    groups.forEach(function (grp) {
      if (!grp.attending) return;
      (grp.guests || []).forEach(function (g) {
        out.push({ guest: g, group: grp });
      });
    });
    return out;
  }

  function getSeatedGuestsForTable(tableId) {
    return getAllAttendingGuests().filter(function (entry) {
      return entry.guest.table_id === tableId;
    });
  }

  function getRemainingSeats(tableId) {
    const meta = getTableMeta(tableId);
    if (!meta) return 0;
    return Math.max(0, meta.capacity - getSeatedGuestsForTable(tableId).length);
  }

  async function persistGuestTableUpdate(guestIds, newTableId) {
    if (!IS_SUPABASE_LIVE) {
      saveLocalData();
      return;
    }
    try {
      const idFilter = "in.(" + guestIds.map(encodeURIComponent).join(",") + ")";
      await supabaseFetch("rsvp_guests?id=" + idFilter, {
        method: "PATCH",
        body: { table_id: newTableId || null },
      });
    } catch (err) {
      showToast("Could not save seat change to Supabase.");
    }
  }

  async function restoreSeatSnapshot(snapshot) {
    if (!Array.isArray(snapshot) || !snapshot.length) return;
    const byTarget = {};
    snapshot.forEach(function (entry) {
      groups.forEach(function (grp) {
        (grp.guests || []).forEach(function (g) {
          if (g.id === entry.id) g.table_id = entry.table_id || null;
        });
      });
      const key = entry.table_id || "__NULL__";
      if (!byTarget[key]) byTarget[key] = [];
      byTarget[key].push(entry.id);
    });
    renderAll();
    const keys = Object.keys(byTarget);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      await persistGuestTableUpdate(byTarget[k], k === "__NULL__" ? null : k);
    }
    showToast("Seating change undone.");
    scheduleAutoSheetSync();
  }

  async function assignGuestsToTable(guestIds, tableId) {
    const meta = tableId ? getTableMeta(tableId) : null;
    const uniqueIds = Array.from(new Set(guestIds));
    if (!uniqueIds.length) return;

    if (tableId && meta) {
      // Count how many of these guests are NOT already at tableId
      const alreadyThere = new Set(
        getSeatedGuestsForTable(tableId).map(function (e) {
          return e.guest.id;
        })
      );
      const incomingCount = uniqueIds.filter(function (id) {
        return !alreadyThere.has(id);
      }).length;
      const openSeats = getRemainingSeats(tableId);

      if (incomingCount > openSeats) {
        showToast(
          meta.display +
            " only has " +
            openSeats +
            " open seat" +
            (openSeats === 1 ? "" : "s") +
            " (need " +
            incomingCount +
            "). Try a Long Table, split the party, or Swap People."
        );
        return;
      }
    }

    const prevSnapshot = [];
    groups.forEach(function (grp) {
      (grp.guests || []).forEach(function (g) {
        if (uniqueIds.indexOf(g.id) !== -1) {
          prevSnapshot.push({ id: g.id, table_id: g.table_id || null });
          g.table_id = tableId || null;
        }
      });
    });

    if (tableId) selectedTableId = tableId;
    renderAll();
    await persistGuestTableUpdate(uniqueIds, tableId);

    const msg = meta
      ? "Seated " +
        uniqueIds.length +
        " guest" +
        (uniqueIds.length === 1 ? "" : "s") +
        " at " +
        meta.display
      : "Removed " + uniqueIds.length + " guest" + (uniqueIds.length === 1 ? "" : "s") + " from table.";

    showToast(msg, function () {
      restoreSeatSnapshot(prevSnapshot);
    });
    scheduleAutoSheetSync();
  }

  async function swapTwoGuests(guestIdA, guestIdB) {
    if (!guestIdA || !guestIdB || guestIdA === guestIdB) return;
    let guestA = null;
    let guestB = null;
    groups.forEach(function (grp) {
      (grp.guests || []).forEach(function (g) {
        if (g.id === guestIdA) guestA = g;
        if (g.id === guestIdB) guestB = g;
      });
    });
    if (!guestA || !guestB) return;

    const prevA = guestA.table_id || null;
    const prevB = guestB.table_id || null;
    if (prevA === prevB) {
      showToast("Both guests are already at the same table.");
      return;
    }

    const prevSnapshot = [
      { id: guestA.id, table_id: prevA },
      { id: guestB.id, table_id: prevB },
    ];
    guestA.table_id = prevB;
    guestB.table_id = prevA;

    renderAll();
    await Promise.all([
      persistGuestTableUpdate([guestA.id], prevB),
      persistGuestTableUpdate([guestB.id], prevA),
    ]);

    const tA = prevB ? (getTableMeta(prevB) || { display: prevB }).display : "Unseated";
    const tB = prevA ? (getTableMeta(prevA) || { display: prevA }).display : "Unseated";
    showToast(
      "Swapped " + guestA.full_name + " (" + tA + ") ⇄ " + guestB.full_name + " (" + tB + ")",
      function () {
        restoreSeatSnapshot(prevSnapshot);
      }
    );
    scheduleAutoSheetSync();
  }

  async function assignWholePartyToTable(groupId, tableId) {
    const grp = groups.find(function (g) {
      return g.id === groupId;
    });
    if (!grp || !grp.attending) return;
    const ids = (grp.guests || []).map(function (g) {
      return g.id;
    });
    await assignGuestsToTable(ids, tableId);
  }

  let labelSaveTimer = null;
  function saveTableLabel(tableId, labelValue) {
    tableLabels[tableId] = labelValue;
    renderFloorplanTables();
    scheduleAutoSheetSync();

    clearTimeout(labelSaveTimer);
    labelSaveTimer = setTimeout(async function () {
      if (!IS_SUPABASE_LIVE) {
        saveLocalData();
        return;
      }
      try {
        await supabaseFetch("table_labels", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: { table_id: tableId, label: labelValue, updated_at: new Date().toISOString() },
        });
      } catch (err) {
        // ignore silent save error
      }
    }, 350);
  }

  async function createNewParty(payload) {
    if (IS_SUPABASE_LIVE) {
      try {
        const insertedGroup = await supabaseFetch("rsvp_groups", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: {
            group_name: payload.group_name,
            primary_contact: payload.primary_contact,
            attending: payload.attending,
            notes: payload.notes,
          },
        });
        const grpRow = Array.isArray(insertedGroup) ? insertedGroup[0] : insertedGroup;
        const guestPayload = payload.guests.map(function (g, idx) {
          return {
            group_id: grpRow.id,
            full_name: g.full_name,
            is_primary: idx === 0,
            dietary: g.dietary || "none",
            table_id: payload.attending ? g.table_id || null : null,
          };
        });
        const insertedGuests = await supabaseFetch("rsvp_guests", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: guestPayload,
        });
        groups.unshift(Object.assign({}, grpRow, { guests: insertedGuests || [] }));
        renderAll();
        showToast("Added " + payload.group_name + " to Supabase.");
    scheduleAutoSheetSync();
        return;
      } catch (err) {
        showToast("Could not save to Supabase — check schema & RLS policies.");
        return;
      }
    }

    const groupId = makeId("grp");
    const newGroup = {
      id: groupId,
      group_name: payload.group_name,
      primary_contact: payload.primary_contact,
      attending: payload.attending,
      notes: payload.notes,
      created_at: new Date().toISOString(),
      guests: payload.guests.map(function (g, idx) {
        return {
          id: makeId("gst"),
          group_id: groupId,
          full_name: g.full_name,
          is_primary: idx === 0,
          dietary: g.dietary || "none",
          table_id: payload.attending ? g.table_id || null : null,
        };
      }),
    };
    groups.unshift(newGroup);
    saveLocalData();
    renderAll();
    showToast("Added " + payload.group_name);
    scheduleAutoSheetSync();
  }

  async function updateExistingParty(groupId, payload) {
    const grp = groups.find(function (g) {
      return g.id === groupId;
    });
    if (!grp) return;

    const existingGuests = Array.isArray(grp.guests) ? grp.guests : [];
    const submittedIds = new Set(
      payload.guests
        .map(function (g) {
          return g.id;
        })
        .filter(Boolean)
    );
    const removedIds = existingGuests
      .map(function (g) {
        return g.id;
      })
      .filter(function (id) {
        return !submittedIds.has(id);
      });

    if (IS_SUPABASE_LIVE) {
      try {
        await supabaseFetch("rsvp_groups?id=eq." + encodeURIComponent(groupId), {
          method: "PATCH",
          body: {
            group_name: payload.group_name,
            primary_contact: payload.primary_contact,
            attending: payload.attending,
            notes: payload.notes,
          },
        });

        // Remove deleted guests
        if (removedIds.length) {
          const idList = removedIds.map(encodeURIComponent).join(",");
          await supabaseFetch("rsvp_guests?id=in.(" + idList + ")", {
            method: "DELETE",
          });
        }

        // Update existing guests & collect newly added ones
        const updatedList = [];
        const newRowsToInsert = [];

        for (let i = 0; i < payload.guests.length; i += 1) {
          const item = payload.guests[i];
          const resolvedTable = payload.attending ? item.table_id || null : null;
          if (item.id) {
            await supabaseFetch("rsvp_guests?id=eq." + encodeURIComponent(item.id), {
              method: "PATCH",
              body: {
                full_name: item.full_name,
                is_primary: i === 0,
                dietary: item.dietary || "none",
                table_id: resolvedTable,
              },
            });
            updatedList.push({
              id: item.id,
              group_id: groupId,
              full_name: item.full_name,
              is_primary: i === 0,
              dietary: item.dietary || "none",
              table_id: resolvedTable,
            });
          } else {
            newRowsToInsert.push({
              group_id: groupId,
              full_name: item.full_name,
              is_primary: i === 0,
              dietary: item.dietary || "none",
              table_id: resolvedTable,
            });
          }
        }

        if (newRowsToInsert.length) {
          const inserted = await supabaseFetch("rsvp_guests", {
            method: "POST",
            headers: { Prefer: "return=representation" },
            body: newRowsToInsert,
          });
          if (Array.isArray(inserted)) {
            inserted.forEach(function (row) {
              updatedList.push(row);
            });
          }
        }

        grp.group_name = payload.group_name;
        grp.primary_contact = payload.primary_contact;
        grp.attending = payload.attending;
        grp.notes = payload.notes;
        grp.guests = updatedList;
        renderAll();
        showToast("Updated " + payload.group_name + " in Supabase.");
    scheduleAutoSheetSync();
        return;
      } catch (err) {
        showToast("Could not update party in Supabase.");
        return;
      }
    }

    grp.group_name = payload.group_name;
    grp.primary_contact = payload.primary_contact;
    grp.attending = payload.attending;
    grp.notes = payload.notes;
    grp.guests = payload.guests.map(function (g, idx) {
      return {
        id: g.id || makeId("gst"),
        group_id: groupId,
        full_name: g.full_name,
        is_primary: idx === 0,
        dietary: g.dietary || "none",
        table_id: payload.attending ? g.table_id || null : null,
      };
    });
    saveLocalData();
    renderAll();
    showToast("Updated " + payload.group_name + ".");
    scheduleAutoSheetSync();
  }

  async function deleteParty(groupId) {
    const grp = groups.find(function (g) {
      return g.id === groupId;
    });
    if (!grp) return;
    if (!window.confirm('Remove "' + grp.group_name + '" and all guests in this party?')) return;

    if (IS_SUPABASE_LIVE) {
      try {
        await supabaseFetch("rsvp_groups?id=eq." + encodeURIComponent(groupId), {
          method: "DELETE",
        });
      } catch (err) {
        showToast("Failed to delete from Supabase.");
        return;
      }
    }

    groups = groups.filter(function (g) {
      return g.id !== groupId;
    });
    if (!IS_SUPABASE_LIVE) saveLocalData();
    renderAll();
    showToast("Removed " + grp.group_name);
    scheduleAutoSheetSync();
  }

  // --------------------------------------------------------------------------
  // Rendering: KPI Strip, Floorplan, Party Sidebar, Table Inspector, Tracker
  // --------------------------------------------------------------------------
  function getGroupSideKey(grp) {
    const parsed = parseGroupSideAndNote(grp && grp.notes);
    const sideStr = (parsed.side || "").toLowerCase();
    if (sideStr.indexOf("groom") !== -1 || sideStr.indexOf("seah yi") !== -1) return "groom";
    if (sideStr.indexOf("bride") !== -1 || sideStr.indexOf("charlene") !== -1) return "bride";
    return "other";
  }

  function renderKPIs() {
    let attendingCount = 0;
    let seatedCount = 0;
    let declinedCount = 0;
    let attendingGroups = 0;
    let groomCount = 0;
    let brideCount = 0;
    const dietCounts = {};

    groups.forEach(function (grp) {
      const gList = grp.guests || [];
      if (grp.attending) {
        attendingGroups += 1;
        const sideKey = getGroupSideKey(grp);
        if (sideKey === "groom") groomCount += gList.length;
        else if (sideKey === "bride") brideCount += gList.length;
        gList.forEach(function (g) {
          attendingCount += 1;
          if (g.table_id) seatedCount += 1;
          if (g.dietary && g.dietary !== "none") {
            dietCounts[g.dietary] = (dietCounts[g.dietary] || 0) + 1;
          }
        });
      } else {
        declinedCount += Math.max(1, gList.length);
      }
    });

    const unseatedCount = Math.max(0, attendingCount - seatedCount);
    const pct = attendingCount ? Math.round((seatedCount / attendingCount) * 100) : 0;
    const specialTotal = Object.keys(dietCounts).reduce(function (sum, k) {
      return sum + dietCounts[k];
    }, 0);
    const dietBreakdown = Object.keys(dietCounts)
      .map(function (k) {
        return dietCounts[k] + " " + (DIETARY_LABELS[k] || k).split(" ")[0];
      })
      .join(" · ");

    const sideSub =
      groomCount || brideCount
        ? "of 240 · Groom " + groomCount + " / Bride " + brideCount
        : "of 240 Glasshouse seats";

    document.getElementById("kpi-attending").textContent = String(attendingCount);
    document.getElementById("kpi-capacity-sub").textContent = sideSub;
    document.getElementById("kpi-seated").textContent = String(seatedCount);
    document.getElementById("kpi-seated-pct").textContent = pct + "% assigned";
    document.getElementById("kpi-unseated").textContent = String(unseatedCount);
    document.getElementById("kpi-groups").textContent = String(attendingGroups);
    document.getElementById("kpi-groups-sub").textContent = groups.length + " total RSVPs";
    document.getElementById("kpi-declined").textContent = String(declinedCount);
    document.getElementById("kpi-dietary").textContent = String(specialTotal);
    document.getElementById("kpi-dietary-sub").textContent = dietBreakdown || "All standard menus";
    if (rsvpTabCountEl) {
      rsvpTabCountEl.textContent = String(attendingCount + declinedCount);
    }
    if (wishesTabCountEl) {
      const visibleWishesCount = adminWishes.filter(function (w) {
        return w && !hiddenWishIds.has(String(w.id || ""));
      }).length;
      wishesTabCountEl.textContent = String(visibleWishesCount);
    }
  }

  function renderFloorplanTables() {
    if (!floorplanTablesLayer) return;
    const q = partySearch.trim().toLowerCase();

    floorplanTablesLayer.innerHTML = GLASSHOUSE_TABLES.map(function (tb) {
      const seatedEntries = getSeatedGuestsForTable(tb.id);
      const seated = seatedEntries.length;
      const isFull = seated >= tb.capacity;
      const isPartial = seated > 0 && !isFull;
      const isSel = tb.id === selectedTableId;
      const label = tableLabels[tb.id] || "";
      const isSearchMatch =
        Boolean(q) &&
        (label.toLowerCase().indexOf(q) !== -1 ||
          seatedEntries.some(function (e) {
            return (
              (e.guest.full_name || "").toLowerCase().indexOf(q) !== -1 ||
              (e.group.group_name || "").toLowerCase().indexOf(q) !== -1
            );
          }));
      const shapeClass =
        tb.type === "long"
          ? "fp-table--long"
          : tb.type === "vip"
            ? "fp-table--vip"
            : "fp-table--round";

      const notRecNote = tb.notRecommended ? " · Not recommended (side of stage)" : "";
      return (
        '<button type="button" class="fp-table ' +
        shapeClass +
        (isFull ? " is-full" : isPartial ? " is-partial" : "") +
        (tb.notRecommended ? " is-not-recommended" : "") +
        (isSel ? " is-selected" : "") +
        (isSearchMatch ? " is-search-match" : "") +
        '" data-table-id="' +
        tb.id +
        '" style="left:' +
        tb.x +
        "%;top:" +
        tb.y +
        '%;" aria-label="' +
        escapeHtml(tb.display + ", " + seated + " of " + tb.capacity + " seats filled" + notRecNote) +
        '">' +
        '<span class="fp-table__name">' +
        escapeHtml(tb.name) +
        "</span>" +
        '<span class="fp-table__count">' +
        seated +
        "/" +
        tb.capacity +
        "</span>" +
        (tb.type === "long" && label
          ? '<span class="fp-table__tag">' + escapeHtml(label) + "</span>"
          : "") +
        "</button>"
      );
    }).join("");
  }

  function renderPartySidebar() {
    if (!partyListEl) return;
    const q = partySearch.trim().toLowerCase();
    const selMeta = getTableMeta(selectedTableId);

    const attendingGroups = groups.filter(function (grp) {
      if (!grp.attending) return false;
      const gList = grp.guests || [];
      const unseatedCount = gList.filter(function (g) {
        return !g.table_id;
      }).length;

      if (partyFilter === "unseated" && unseatedCount === 0) return false;
      if (partyFilter === "seated" && unseatedCount === gList.length) return false;
      if (partySideFilter !== "all" && getGroupSideKey(grp) !== partySideFilter) return false;

      if (q) {
        const hay = (
          grp.group_name +
          " " +
          (grp.notes || "") +
          " " +
          gList
            .map(function (g) {
              return g.full_name;
            })
            .join(" ")
        ).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (partyPanelCountEl) {
      partyPanelCountEl.textContent = String(attendingGroups.length);
    }

    if (!attendingGroups.length) {
      partyListEl.innerHTML =
        '<div class="empty-state">' +
        (partyFilter === "unseated"
          ? "Every attending party has been seated! Switch to <strong>All</strong> to review or rearrange."
          : "No matching parties found.") +
        "</div>";
      return;
    }

    partyListEl.innerHTML = attendingGroups
      .map(function (grp) {
        const gList = grp.guests || [];
        const seatedTables = Array.from(
          new Set(
            gList
              .map(function (g) {
                return g.table_id;
              })
              .filter(Boolean)
          )
        );
        const unseatedGuests = gList.filter(function (g) {
          return !g.table_id;
        });

        let statusTag = '<span class="tag tag--gold">Unseated</span>';
        if (unseatedGuests.length === 0 && seatedTables.length === 1) {
          statusTag = '<span class="tag tag--olive">Table ' + escapeHtml(seatedTables[0]) + "</span>";
        } else if (seatedTables.length > 0) {
          statusTag =
            '<span class="tag tag--olive">' +
            seatedTables
              .map(function (tId) {
                return "T" + tId;
              })
              .join(", ") +
            (unseatedGuests.length ? " · " + unseatedGuests.length + " left" : "") +
            "</span>";
        }

        const guestsHtml = gList
          .map(function (g) {
            const dietBadge =
              g.dietary && g.dietary !== "none"
                ? '<span class="tag tag--diet">' +
                  escapeHtml((DIETARY_LABELS[g.dietary] || g.dietary).split(" ")[0]) +
                  "</span>"
                : "";
            const tableChip = g.table_id
              ? '<span class="tag tag--olive">T' + escapeHtml(g.table_id) + "</span>"
              : "";
            const actionBtn =
              g.table_id !== selectedTableId
                ? '<button type="button" class="guest-mini-row__action js-seat-single" data-guest-id="' +
                  escapeHtml(g.id) +
                  '" title="Seat at ' +
                  escapeHtml(selMeta ? selMeta.display : selectedTableId) +
                  '">+ ' +
                  escapeHtml(selectedTableId) +
                  "</button>"
                : '<span class="tag">Here</span>';

            return (
              '<div class="guest-mini-row">' +
              '<div class="guest-mini-row__left" draggable="true" data-drag-kind="guest" data-group-id="' +
              escapeHtml(grp.id) +
              '" data-guest-id="' +
              escapeHtml(g.id) +
              '" title="Drag onto a table">' +
              '<span class="guest-mini-row__name">' +
              escapeHtml(g.full_name) +
              "</span>" +
              dietBadge +
              tableChip +
              "</div>" +
              actionBtn +
              "</div>"
            );
          })
          .join("");

        const allAlreadyAtSelected =
          gList.length > 0 &&
          gList.every(function (g) {
            return g.table_id === selectedTableId;
          });

        return (
          '<article class="party-card" data-group-id="' +
          escapeHtml(grp.id) +
          '">' +
          '<div class="party-card__head">' +
          '<div class="party-card__drag" draggable="true" data-drag-kind="group" data-group-id="' +
          escapeHtml(grp.id) +
          '" title="Drag whole party onto a table">' +
          '<span class="party-card__grip" aria-hidden="true">&#8942;&#8942;</span>' +
          '<span class="party-card__name">' +
          escapeHtml(grp.group_name) +
          "</span>" +
          "</div>" +
          '<div class="party-card__head-right">' +
          '<button type="button" class="btn-link js-edit-party" data-group-id="' +
          escapeHtml(grp.id) +
          '" title="Edit party name, guests, dietary &amp; notes">Edit</button>' +
          statusTag +
          "</div>" +
          "</div>" +
          '<div class="party-card__meta">' +
          '<span class="tag">' +
          gList.length +
          " pax</span>" +
          (grp.notes ? '<span class="tag">' + escapeHtml(grp.notes.slice(0, 32)) + "</span>" : "") +
          "</div>" +
          '<div class="party-card__guests">' +
          guestsHtml +
          "</div>" +
          (gList.length > 1
            ? '<div class="party-card__actions">' +
              (allAlreadyAtSelected
                ? '<button type="button" class="seat-party-btn seat-party-btn--secondary js-unseat-party" data-group-id="' +
                  escapeHtml(grp.id) +
                  '">Unseat Party</button>'
                : '<button type="button" class="seat-party-btn js-seat-party" data-group-id="' +
                  escapeHtml(grp.id) +
                  '">Seat Whole Party &rarr; ' +
                  escapeHtml(selMeta ? selMeta.display : selectedTableId) +
                  "</button>") +
              "</div>"
            : "") +
          "</article>"
        );
      })
      .join("");
  }

  function buildTableOptionsHtml(currentTableId) {
    let html = '<option value="">Unseated</option>';
    GLASSHOUSE_TABLES.forEach(function (tb) {
      const count = getSeatedGuestsForTable(tb.id).length;
      html +=
        '<option value="' +
        tb.id +
        '"' +
        (tb.id === currentTableId ? " selected" : "") +
        ">" +
        escapeHtml(tb.display + " (" + count + "/" + tb.capacity + ")") +
        "</option>";
    });
    return html;
  }

  function renderTableInspector() {
    const meta = getTableMeta(selectedTableId) || GLASSHOUSE_TABLES[0];
    selectedTableId = meta.id;
    const seatedEntries = getSeatedGuestsForTable(meta.id);
    const pct = Math.min(100, Math.round((seatedEntries.length / meta.capacity) * 100));

    inspectorTypeEl.textContent =
      meta.type === "vip"
        ? "VIP Round Table · 10 pax"
        : meta.type === "long"
          ? "Long Banquet Table · 30 pax"
          : "Round Banquet Table · 10 pax";
    inspectorTitleEl.textContent = meta.display;
    inspectorCapacityEl.textContent = seatedEntries.length + " / " + meta.capacity;
    inspectorCapacityEl.classList.toggle("is-full", seatedEntries.length >= meta.capacity);
    inspectorMeterFill.style.width = pct + "%";

    if (document.activeElement !== tableNicknameInput) {
      tableNicknameInput.value = tableLabels[meta.id] || "";
    }

    // Dietary summary for Andaz kitchen/servers
    const dietMap = {};
    seatedEntries.forEach(function (entry) {
      const d = entry.guest.dietary;
      if (d && d !== "none") {
        dietMap[d] = (dietMap[d] || 0) + 1;
      }
    });
    const dietKeys = Object.keys(dietMap);
    if (dietKeys.length) {
      inspectorDietaryEl.innerHTML = dietKeys
        .map(function (k) {
          return (
            '<span class="tag tag--diet">' +
            dietMap[k] +
            " &times; " +
            escapeHtml(DIETARY_LABELS[k] || k) +
            "</span>"
          );
        })
        .join("");
      inspectorDietaryEl.hidden = false;
    } else {
      inspectorDietaryEl.hidden = true;
      inspectorDietaryEl.innerHTML = "";
    }

    unseatTableBtn.hidden = seatedEntries.length === 0;

    if (!seatedEntries.length) {
      inspectorGuestListEl.innerHTML =
        '<div class="empty-state">No guests assigned to <strong>' +
        escapeHtml(meta.display) +
        "</strong> yet. Drag a party onto this table or click <strong>Seat Whole Party</strong> on the left.</div>";
      return;
    }

    inspectorGuestListEl.innerHTML = seatedEntries
      .map(function (entry) {
        const g = entry.guest;
        const grp = entry.group;
        const dietBadge =
          g.dietary && g.dietary !== "none"
            ? '<span class="tag tag--diet">' + escapeHtml(DIETARY_LABELS[g.dietary] || g.dietary) + "</span>"
            : "";

        return (
          '<div class="seated-guest-item">' +
          '<div class="seated-guest-item__info">' +
          '<span class="seated-guest-item__name">' +
          escapeHtml(g.full_name) +
          "</span>" +
          '<div class="seated-guest-item__sub">' +
          ((grp.group_name || "").trim() && (grp.group_name || "").trim() !== (g.full_name || "").trim()
            ? "<span>Party: " + escapeHtml(grp.group_name) + "</span>"
            : "") +
          dietBadge +
          "</div></div>" +
          '<div class="seated-guest-item__controls">' +
          '<select class="move-select js-move-guest" data-guest-id="' +
          escapeHtml(g.id) +
          '" aria-label="Move ' +
          escapeHtml(g.full_name) +
          ' to another table">' +
          buildTableOptionsHtml(meta.id) +
          "</select>" +
          '<button type="button" class="swap-btn js-swap-guest" data-guest-id="' +
          escapeHtml(g.id) +
          '" title="Swap seat with another person" aria-label="Swap ' +
          escapeHtml(g.full_name) +
          ' with another guest">&#8644;</button>' +
          '<button type="button" class="unseat-btn js-unseat-guest" data-guest-id="' +
          escapeHtml(g.id) +
          '" title="Unseat guest" aria-label="Unseat ' +
          escapeHtml(g.full_name) +
          '">&times;</button>' +
          "</div></div>"
        );
      })
      .join("");
  }

  function renderGuestTracker() {
    if (!trackerContentEl) return;
    const q = trackerSearch.trim().toLowerCase();

    const filteredGroups = groups.filter(function (grp) {
      const gList = grp.guests || [];
      if (trackerFilter === "attending" && !grp.attending) return false;
      if (trackerFilter === "declined" && grp.attending) return false;
      if (trackerSideFilter !== "all" && getGroupSideKey(grp) !== trackerSideFilter) return false;
      if (trackerFilter === "unseated") {
        if (
          !grp.attending ||
          !gList.some(function (g) {
            return !g.table_id;
          })
        ) {
          return false;
        }
      }
      if (trackerFilter === "dietary") {
        if (
          !gList.some(function (g) {
            return g.dietary && g.dietary !== "none";
          })
        ) {
          return false;
        }
      }
      if (q) {
        const hay = (
          grp.group_name +
          " " +
          (grp.primary_contact || "") +
          " " +
          (grp.notes || "") +
          " " +
          gList
            .map(function (g) {
              return g.full_name + " " + (DIETARY_LABELS[g.dietary] || "");
            })
            .join(" ")
        ).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (!filteredGroups.length) {
      trackerContentEl.innerHTML =
        '<div class="empty-state">No RSVPs match the current search or filter.</div>';
      return;
    }

    if (trackerMode === "grouped") {
      trackerContentEl.innerHTML =
        '<div class="tracker-groups-grid">' +
        filteredGroups
          .map(function (grp) {
            const gList = grp.guests || [];
            const statusPill = grp.attending
              ? '<span class="tag tag--olive">Attending · ' + gList.length + " pax</span>"
              : '<span class="tag">Declined</span>';

            const rows = gList
              .map(function (g) {
                const hasDiet = Boolean(g.dietary && g.dietary !== "none");
                const dietCls = hasDiet ? "tag tag--diet tag--diet-" + escapeHtml(g.dietary) : "";
                const diet = hasDiet
                  ? '<span class="' +
                    dietCls +
                    '">' +
                    escapeHtml(DIETARY_LABELS[g.dietary] || g.dietary) +
                    "</span>"
                  : "";
                const seatCtrl = grp.attending
                  ? '<select class="move-select js-move-guest" data-guest-id="' +
                    escapeHtml(g.id) +
                    '" aria-label="Assign table for ' +
                    escapeHtml(g.full_name) +
                    '">' +
                    buildTableOptionsHtml(g.table_id || "") +
                    "</select>"
                  : '<span class="tag">—</span>';

                return (
                  '<div class="guest-mini-row' +
                  (hasDiet ? " guest-mini-row--diet" : "") +
                  '">' +
                  '<div class="guest-mini-row__left">' +
                  '<span class="guest-mini-row__name">' +
                  escapeHtml(g.full_name) +
                  "</span>" +
                  diet +
                  "</div>" +
                  seatCtrl +
                  "</div>"
                );
              })
              .join("");

            return (
              '<article class="tracker-group-card' +
              (grp.attending ? "" : " is-declined") +
              '">' +
              '<div class="tracker-group-card__top">' +
              "<div>" +
              '<h3 class="tracker-group-card__title">' +
              escapeHtml(grp.group_name) +
              "</h3>" +
              (grp.primary_contact
                ? '<div class="tracker-group-card__contact">' +
                  escapeHtml(grp.primary_contact) +
                  "</div>"
                : "") +
              "</div>" +
              statusPill +
              "</div>" +
              '<div class="party-card__guests">' +
              rows +
              "</div>" +
              (grp.notes
                ? '<p class="tracker-group-card__notes">' + escapeHtml(grp.notes) + "</p>"
                : "") +
              '<div class="party-card__actions">' +
              '<span class="tracker-group-card__contact">RSVP&rsquo;d ' +
              escapeHtml(formatSgtDate(grp.created_at)) +
              "</span>" +
              '<div class="party-card__head-right">' +
              '<button type="button" class="btn-link js-edit-party" data-group-id="' +
              escapeHtml(grp.id) +
              '">Edit Party</button>' +
              '<button type="button" class="btn-link btn-link--danger js-delete-party" data-group-id="' +
              escapeHtml(grp.id) +
              '">Remove Party</button>' +
              "</div>" +
              "</div>" +
              "</article>"
            );
          })
          .join("") +
        "</div>";
      return;
    }

    // Flat All-Guests Table View
    const flatRows = [];
    filteredGroups.forEach(function (grp) {
      (grp.guests || []).forEach(function (g) {
        if (trackerFilter === "unseated" && (!grp.attending || g.table_id)) return;
        if (trackerFilter === "dietary" && (!g.dietary || g.dietary === "none")) return;
        flatRows.push({ guest: g, group: grp });
      });
    });

    trackerContentEl.innerHTML =
      '<div class="tracker-table-wrap"><table class="tracker-table"><thead><tr>' +
      "<th>Guest Name</th><th>Party Group</th><th>Status</th><th>Dietary</th><th>Glasshouse Table</th><th>Contact</th><th>RSVP Date (SGT)</th><th>Notes</th>" +
      "</tr></thead><tbody>" +
      flatRows
        .map(function (row) {
          const g = row.guest;
          const grp = row.group;
          return (
            "<tr>" +
            "<td><strong>" +
            escapeHtml(g.full_name) +
            "</strong></td>" +
            "<td>" +
            escapeHtml(grp.group_name) +
            "</td>" +
            "<td>" +
            (grp.attending
              ? '<span class="tag tag--olive">Attending</span>'
              : '<span class="tag">Declined</span>') +
            "</td>" +
            "<td>" +
            (g.dietary && g.dietary !== "none"
              ? '<span class="tag tag--diet">' + escapeHtml(DIETARY_LABELS[g.dietary] || g.dietary) + "</span>"
              : "Standard") +
            "</td>" +
            "<td>" +
            (grp.attending
              ? '<select class="move-select js-move-guest" data-guest-id="' +
                escapeHtml(g.id) +
                '">' +
                buildTableOptionsHtml(g.table_id || "") +
                "</select>"
              : "—") +
            "</td>" +
            "<td>" +
            escapeHtml(grp.primary_contact || "—") +
            "</td>" +
            "<td>" +
            escapeHtml(formatSgtDate(grp.created_at)) +
            "</td>" +
            "<td>" +
            escapeHtml(grp.notes || "—") +
            "</td>" +
            "</tr>"
          );
        })
        .join("") +
      "</tbody></table></div>";
  }

  function formatCheckinTime(iso) {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleTimeString("en-SG", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Singapore",
      });
    } catch (e) {
      return "";
    }
  }

  function renderSeatFinderToggle() {
    if (!seatFinderToggleBtn || !seatFinderToggleLabel) return;
    seatFinderToggleBtn.classList.toggle("is-live", seatFinderLive);
    seatFinderToggleLabel.textContent = seatFinderLive
      ? "Find My Seat: Live"
      : "Find My Seat: Hidden";
  }

  async function toggleSeatFinderLive() {
    seatFinderLive = !seatFinderLive;
    renderSeatFinderToggle();
    try {
      localStorage.setItem(LOCAL_SEAT_FINDER_KEY, seatFinderLive ? "true" : "false");
    } catch (e) {
      // ignore
    }
    if (IS_SUPABASE_LIVE) {
      try {
        await supabaseFetch("table_labels", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: {
            table_id: SETTING_SEAT_FINDER_KEY,
            label: seatFinderLive ? "true" : "false",
            updated_at: new Date().toISOString(),
          },
        });
      } catch (err) {
        showToast("Could not save Find My Seat toggle to Supabase.");
        return;
      }
    }
    showToast(
      seatFinderLive
        ? "Find My Seat (/seat) is now LIVE for guests."
        : "Find My Seat (/seat) is now HIDDEN (shows Coming Soon)."
    );
  }

  async function toggleGuestCheckin(guestIds, markArrived) {
    const ids = (guestIds || []).filter(Boolean);
    if (!ids.length) return;
    const nowIso = markArrived ? new Date().toISOString() : "";

    ids.forEach(function (id) {
      if (nowIso) {
        checkins[id] = nowIso;
      } else {
        delete checkins[id];
      }
    });

    try {
      localStorage.setItem(LOCAL_CHECKINS_KEY, JSON.stringify(checkins));
    } catch (e) {
      // ignore
    }

    renderCheckinView();

    if (IS_SUPABASE_LIVE) {
      try {
        const rows = ids.map(function (id) {
          return {
            table_id: CHECKIN_PREFIX + id,
            label: nowIso,
            updated_at: new Date().toISOString(),
          };
        });
        await supabaseFetch("table_labels", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: rows,
        });
      } catch (err) {
        showToast("Check-in sync to Supabase failed — please retry.");
      }
    }
  }

  function renderCheckinView() {
    const attendingGroups = groups.filter(function (g) {
      return g.attending;
    });

    let totalGuests = 0;
    let arrivedGuests = 0;
    attendingGroups.forEach(function (grp) {
      (grp.guests || []).forEach(function (g) {
        totalGuests += 1;
        if (checkins[g.id]) arrivedGuests += 1;
      });
    });

    const pct = totalGuests ? Math.round((arrivedGuests / totalGuests) * 100) : 0;
    if (checkinTabCountEl) checkinTabCountEl.textContent = arrivedGuests + "/" + totalGuests;
    if (checkinArrivedCountEl) checkinArrivedCountEl.textContent = String(arrivedGuests);
    if (checkinTotalCountEl) checkinTotalCountEl.textContent = String(totalGuests);
    if (checkinPctLabelEl) checkinPctLabelEl.textContent = pct + "%";
    if (checkinBarFillEl) checkinBarFillEl.style.width = pct + "%";

    if (!checkinListEl) return;

    const q = (checkinSearch || "").trim().toLowerCase();
    const filtered = attendingGroups.filter(function (grp) {
      const members = grp.guests || [];
      if (!members.length) return false;
      const arrivedCount = members.filter(function (g) {
        return Boolean(checkins[g.id]);
      }).length;

      if (checkinFilter === "pending" && arrivedCount === members.length) return false;
      if (checkinFilter === "arrived" && arrivedCount === 0) return false;

      if (!q) return true;
      const hay = (
        (grp.group_name || "") +
        " " +
        (grp.notes || "") +
        " " +
        members
          .map(function (g) {
            const tb = g.table_id ? getTableMeta(g.table_id) : null;
            return (
              (g.full_name || "") +
              " " +
              (g.table_id ? "t" + g.table_id + " " + g.table_id + " " + (tb ? tb.display : "") : "unseated")
            );
          })
          .join(" ")
      ).toLowerCase();
      return hay.includes(q);
    });

    if (!filtered.length) {
      checkinListEl.innerHTML =
        '<div class="empty-state">No guests match this check-in filter.</div>';
      return;
    }

    checkinListEl.innerHTML = filtered
      .map(function (grp) {
        const members = grp.guests || [];
        const arrivedCount = members.filter(function (g) {
          return Boolean(checkins[g.id]);
        }).length;
        const allArrived = arrivedCount === members.length;

        const uniqueTables = [];
        members.forEach(function (g) {
          if (g.table_id && !uniqueTables.includes(g.table_id)) uniqueTables.push(g.table_id);
        });
        const tableBadges = uniqueTables.length
          ? uniqueTables
              .map(function (tid) {
                const tb = getTableMeta(tid);
                return (
                  '<span class="checkin-table-pill">' +
                  escapeHtml(tb ? tb.display : "Table " + tid) +
                  "</span>"
                );
              })
              .join("")
          : '<span class="checkin-table-pill checkin-table-pill--unseated">Unseated</span>';

        const memberIdsAttr = members
          .map(function (g) {
            return g.id;
          })
          .join(",");

        const rowsHtml = members
          .map(function (g) {
            const arrivedIso = checkins[g.id] || "";
            const isArrived = Boolean(arrivedIso);
            const dietChip =
              g.dietary && g.dietary !== "none"
                ? '<span class="tag tag--diet">' +
                  escapeHtml(DIETARY_LABELS[g.dietary] || g.dietary) +
                  "</span>"
                : "";
            const timeHtml = isArrived
              ? '<span class="checkin-guest-time">' + escapeHtml(formatCheckinTime(arrivedIso)) + "</span>"
              : "";

            return (
              '<div class="checkin-guest-row' +
              (isArrived ? " is-arrived" : "") +
              '">' +
              '<div class="checkin-guest-info">' +
              '<span class="checkin-guest-name">' +
              escapeHtml(g.full_name) +
              "</span>" +
              dietChip +
              timeHtml +
              "</div>" +
              '<button type="button" class="checkin-toggle-btn js-checkin-guest' +
              (isArrived ? " is-arrived" : "") +
              '" data-guest-id="' +
              escapeHtml(g.id) +
              '" data-arrived="' +
              (isArrived ? "1" : "0") +
              '">' +
              (isArrived ? "Arrived &#10003;" : "Check In") +
              "</button>" +
              "</div>"
            );
          })
          .join("");

        return (
          '<article class="checkin-card' +
          (allArrived ? " is-complete" : "") +
          '">' +
          '<div class="checkin-card__head">' +
          "<div>" +
          '<h3 class="checkin-card__title">' +
          escapeHtml(grp.group_name) +
          "</h3>" +
          '<div class="checkin-card__sub">' +
          tableBadges +
          '<span class="tag">' +
          arrivedCount +
          "/" +
          members.length +
          " arrived</span>" +
          (grp.notes ? '<span class="tag">' + escapeHtml(grp.notes.slice(0, 42)) + "</span>" : "") +
          "</div>" +
          "</div>" +
          (members.length > 1
            ? '<button type="button" class="checkin-party-btn js-checkin-party' +
              (allArrived ? " is-done" : "") +
              '" data-guest-ids="' +
              escapeHtml(memberIdsAttr) +
              '" data-all-arrived="' +
              (allArrived ? "1" : "0") +
              '">' +
              (allArrived ? "All Arrived &#10003;" : "Check In Party") +
              "</button>"
            : "") +
          "</div>" +
          '<div class="checkin-guests">' +
          rowsHtml +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function parseGroupSideAndNote(rawNotes) {
    const raw = String(rawNotes || "").trim();
    if (!raw) return { side: "", note: "" };

    const patterns = [
      { re: /^bride['’]?s\s+side(?:\s*\([^)]*\)|\s+family|\s+friends)?\s*(?:[·•—–\-|:,]\s*)?/i, side: "Bride's side" },
      { re: /^groom['’]?s\s+side(?:\s*\([^)]*\)|\s+family|\s+friends)?\s*(?:[·•—–\-|:,]\s*)?/i, side: "Groom's side" },
      { re: /^both\s*\([^)]*\)\s*(?:[·•—–\-|:,]\s*)?/i, side: "Both" },
      { re: /^seah\s*yi\s*(?:&|and)\s*charlene['’]?s\s+friends\s*(?:[·•—–\-|:,]\s*)?/i, side: "Mutual friends" },
    ];

    for (let i = 0; i < patterns.length; i++) {
      if (patterns[i].re.test(raw)) {
        const cleaned = raw.replace(patterns[i].re, "").trim();
        return { side: patterns[i].side, note: cleaned };
      }
    }

    return { side: "", note: raw };
  }

  function openBanquetSheetModal() {
    if (!banquetSheetModal || !banquetSheetBody) return;

    const attending = getAllAttendingGuests();
    const seatedCount = attending.filter(function (item) {
      return Boolean(item.guest.table_id);
    }).length;
    const unseatedList = attending.filter(function (item) {
      return !item.guest.table_id;
    });

    const dietCounts = {
      none: 0,
      vegetarian: 0,
      halal: 0,
      seafood: 0,
      kids: 0,
      other: 0,
    };
    const specialDietRows = [];

    attending.forEach(function (item) {
      const d = item.guest.dietary || "none";
      if (Object.prototype.hasOwnProperty.call(dietCounts, d)) {
        dietCounts[d] += 1;
      } else {
        dietCounts.other += 1;
      }
      if (d !== "none") {
        specialDietRows.push(item);
      }
    });

    specialDietRows.sort(function (a, b) {
      return (a.guest.table_id || "ZZZ").localeCompare(b.guest.table_id || "ZZZ");
    });

    const generatedAt = new Date().toLocaleString("en-SG", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Singapore",
    });

    const summaryHtml =
      '<div class="bq-summary-grid">' +
      '<div class="bq-stat"><span class="bq-stat__label">Total Attending</span><strong class="bq-stat__val">' +
      attending.length +
      "</strong></div>" +
      '<div class="bq-stat"><span class="bq-stat__label">Seated</span><strong class="bq-stat__val">' +
      seatedCount +
      "</strong></div>" +
      '<div class="bq-stat bq-stat--standard"><span class="bq-stat__label">Standard Meal</span><strong class="bq-stat__val">' +
      dietCounts.none +
      "</strong></div>" +
      '<div class="bq-stat bq-stat--vegetarian' +
      (dietCounts.vegetarian ? " is-active" : "") +
      '"><span class="bq-stat__label">Vegetarian</span><strong class="bq-stat__val">' +
      dietCounts.vegetarian +
      "</strong></div>" +
      '<div class="bq-stat bq-stat--halal' +
      (dietCounts.halal ? " is-active" : "") +
      '"><span class="bq-stat__label">Halal / No Pork</span><strong class="bq-stat__val">' +
      dietCounts.halal +
      "</strong></div>" +
      '<div class="bq-stat bq-stat--seafood' +
      (dietCounts.seafood ? " is-active" : "") +
      '"><span class="bq-stat__label">Seafood Allergy</span><strong class="bq-stat__val">' +
      dietCounts.seafood +
      "</strong></div>" +
      '<div class="bq-stat bq-stat--kids' +
      (dietCounts.kids ? " is-active" : "") +
      '"><span class="bq-stat__label">Kids / Baby Chair</span><strong class="bq-stat__val">' +
      dietCounts.kids +
      "</strong></div>" +
      '<div class="bq-stat bq-stat--other' +
      (dietCounts.other ? " is-active" : "") +
      '"><span class="bq-stat__label">Special Diet</span><strong class="bq-stat__val">' +
      dietCounts.other +
      "</strong></div>" +
      "</div>";

    const specialRosterHtml = specialDietRows.length
      ? '<table class="bq-diet-table"><thead><tr><th class="bq-col-table">Table</th><th class="bq-col-guest">Guest Name</th><th class="bq-col-diet">Dietary Requirement</th><th class="bq-col-party">Party</th><th class="bq-col-notes">Notes</th></tr></thead><tbody>' +
        specialDietRows
          .map(function (item) {
            const tb = item.guest.table_id ? getTableMeta(item.guest.table_id) : null;
            const parsedNote = parseGroupSideAndNote(item.group.notes);
            const dietKey = item.guest.dietary || "other";
            const dietClass = "bq-diet-stamp bq-diet-stamp--" + escapeHtml(dietKey);
            return (
              "<tr>" +
              '<td class="bq-col-table"><strong>' +
              escapeHtml(tb ? tb.display : "Unseated") +
              "</strong></td>" +
              '<td class="bq-col-guest">' +
              escapeHtml(item.guest.full_name) +
              "</td>" +
              '<td class="bq-col-diet"><span class="' +
              dietClass +
              '">' +
              escapeHtml(DIETARY_LABELS[dietKey] || dietKey) +
              "</span></td>" +
              '<td class="bq-col-party">' +
              escapeHtml(item.group.group_name) +
              "</td>" +
              '<td class="bq-col-notes' +
              (parsedNote.note ? "" : " bq-col-notes--empty") +
              '">' +
              escapeHtml(parsedNote.note || "—") +
              "</td>" +
              "</tr>"
            );
          })
          .join("") +
        "</tbody></table>"
      : '<p class="bq-empty">No special dietary requirements recorded yet.</p>';

    const tableCardsHtml = GLASSHOUSE_TABLES.map(function (tb) {
      const seated = getSeatedGuestsForTable(tb.id);
      const label = tableLabels[tb.id] || "";
      const tDiets = {};
      seated.forEach(function (item) {
        const d = item.guest.dietary || "none";
        if (d !== "none") tDiets[d] = (tDiets[d] || 0) + 1;
      });
      const dietChips = Object.keys(tDiets)
        .map(function (k) {
          return (
            '<span class="tag tag--diet">' +
            tDiets[k] +
            "&times; " +
            escapeHtml(DIETARY_LABELS[k] || k) +
            "</span>"
          );
        })
        .join("");

      const guestListHtml = seated.length
        ? '<ol class="bq-guest-list">' +
          seated
            .map(function (item) {
              const d = item.guest.dietary;
              const dietNote =
                d && d !== "none"
                  ? " <strong>[" + escapeHtml(DIETARY_LABELS[d] || d) + "]</strong>"
                  : "";
              return "<li>" + escapeHtml(item.guest.full_name) + dietNote + "</li>";
            })
            .join("") +
          "</ol>"
        : '<p class="bq-empty">No guests assigned yet</p>';

      return (
        '<div class="bq-table-card">' +
        '<div class="bq-table-card__head">' +
        "<div>" +
        '<div class="bq-table-card__name">' +
        escapeHtml(tb.display) +
        "</div>" +
        (label ? '<div class="bq-table-card__label">' + escapeHtml(label) + "</div>" : "") +
        "</div>" +
        '<span class="bq-table-card__pax">' +
        seated.length +
        " / " +
        tb.capacity +
        " pax</span>" +
        "</div>" +
        (dietChips ? '<div class="bq-table-card__diets">' + dietChips + "</div>" : "") +
        guestListHtml +
        "</div>"
      );
    }).join("");

    const unseatedCardHtml = unseatedList.length
      ? '<div class="bq-table-card">' +
        '<div class="bq-table-card__head">' +
        '<div class="bq-table-card__name">Unseated Attending Guests</div>' +
        '<span class="bq-table-card__pax">' +
        unseatedList.length +
        " pax</span>" +
        "</div>" +
        '<ol class="bq-guest-list">' +
        unseatedList
          .map(function (item) {
            const d = item.guest.dietary;
            const dietNote =
              d && d !== "none"
                ? " <strong>[" + escapeHtml(DIETARY_LABELS[d] || d) + "]</strong>"
                : "";
            return "<li>" + escapeHtml(item.guest.full_name) + dietNote + "</li>";
          })
          .join("") +
        "</ol>" +
        "</div>"
      : "";

    banquetSheetBody.innerHTML =
      '<div class="bq-doc-header">' +
      "<div>" +
      '<h2 class="bq-doc-title">Seah Yi &amp; Charlene — Banquet Seating &amp; Dietary Sheet</h2>' +
      '<p class="bq-doc-meta">Saturday, 12 June 2027 &middot; The Glasshouse (Level 3), <strong>Andaz by Hyatt</strong> &middot; 5 Fraser Street, Singapore 189354</p>' +
      "</div>" +
      '<p class="bq-doc-meta">Generated: ' +
      escapeHtml(generatedAt) +
      " SGT</p>" +
      "</div>" +
      summaryHtml +
      '<h3 class="bq-section-title">Special Dietary &amp; Baby Chair Roster (Kitchen Reference)</h3>' +
      specialRosterHtml +
      '<h3 class="bq-section-title">Table-by-Table Breakdown (The Glasshouse)</h3>' +
      '<div class="bq-tables-grid">' +
      tableCardsHtml +
      unseatedCardHtml +
      "</div>";

    banquetSheetModal.hidden = false;
  }

  function getDietaryCategoryKey(raw) {
    const str = String(raw || "none").trim();
    if (!str || str === "none") return "none";
    if (/^allergy\s*:/i.test(str) || str === "allergy") return "allergy";
    if (/^special diet\s*:/i.test(str) || str === "other") return "other";
    if (["vegetarian", "halal", "seafood", "kids"].indexOf(str) !== -1) return str;
    return "other";
  }

  function renderDietaryModal() {
    if (!dietaryModal || !dietaryModalBody || !dietaryModalFilters) return;
    const specialGuests = getAllAttendingGuests().filter(function (item) {
      return Boolean(item.guest.dietary && item.guest.dietary !== "none");
    });

    if (dietaryModalCount) {
      dietaryModalCount.textContent =
        specialGuests.length + (specialGuests.length === 1 ? " guest" : " guests");
    }

    const catOrder = ["allergy", "seafood", "halal", "vegetarian", "kids", "other"];
    const catNames = {
      allergy: "Allergy",
      seafood: "Seafood Allergy",
      halal: "Halal",
      vegetarian: "Vegetarian",
      kids: "Kids Meal",
      other: "Special Diet",
    };
    const counts = {};
    specialGuests.forEach(function (item) {
      const cat = getDietaryCategoryKey(item.guest.dietary);
      counts[cat] = (counts[cat] || 0) + 1;
    });

    if (activeDietaryFilter !== "all" && !counts[activeDietaryFilter]) {
      activeDietaryFilter = "all";
    }

    let filtersHtml =
      '<button type="button" class="diet-filter-pill' +
      (activeDietaryFilter === "all" ? " is-active" : "") +
      '" data-diet-filter="all">All <span class="diet-filter-pill__num">' +
      specialGuests.length +
      "</span></button>";

    catOrder.forEach(function (cat) {
      if (!counts[cat]) return;
      filtersHtml +=
        '<button type="button" class="diet-filter-pill' +
        (activeDietaryFilter === cat ? " is-active" : "") +
        '" data-diet-filter="' +
        cat +
        '">' +
        escapeHtml(catNames[cat] || cat) +
        ' <span class="diet-filter-pill__num">' +
        counts[cat] +
        "</span></button>";
    });
    dietaryModalFilters.innerHTML = filtersHtml;

    const filtered = specialGuests
      .filter(function (item) {
        if (activeDietaryFilter === "all") return true;
        return getDietaryCategoryKey(item.guest.dietary) === activeDietaryFilter;
      })
      .sort(function (a, b) {
        const ca = catOrder.indexOf(getDietaryCategoryKey(a.guest.dietary));
        const cb = catOrder.indexOf(getDietaryCategoryKey(b.guest.dietary));
        if (ca !== cb) return ca - cb;
        return (a.guest.full_name || "").localeCompare(b.guest.full_name || "");
      });

    if (!filtered.length) {
      dietaryModalBody.innerHTML =
        '<div class="dietary-modal__empty">No special dietary requirements recorded yet.</div>';
      return;
    }

    dietaryModalBody.innerHTML = filtered
      .map(function (item) {
        const g = item.guest;
        const grp = item.group;
        const cat = getDietaryCategoryKey(g.dietary);
        const dietLabel = DIETARY_LABELS[g.dietary] || g.dietary;
        const tMeta = g.table_id ? getTableMeta(g.table_id) : null;
        const tLabel = g.table_id && tableLabels[g.table_id] ? " · " + tableLabels[g.table_id] : "";
        const parsedNote = parseGroupSideAndNote(grp.notes);
        const partyText =
          grp.group_name && grp.group_name !== g.full_name
            ? "Party: " + grp.group_name
            : parsedNote.side || "Individual RSVP";
        const tableBtnHtml = tMeta
          ? '<button type="button" class="diet-table-pill js-diet-jump-table" data-table-id="' +
            escapeHtml(tMeta.id) +
            '" title="Jump to ' +
            escapeHtml(tMeta.display) +
            ' on floorplan">' +
            escapeHtml(tMeta.display + tLabel) +
            "</button>"
          : '<span class="diet-table-pill diet-table-pill--unseated">Unseated</span>';

        return (
          '<div class="diet-guest-row diet-guest-row--' +
          escapeHtml(cat) +
          '">' +
          '<div class="diet-guest-row__info">' +
          '<div class="diet-guest-row__top">' +
          '<span class="diet-guest-row__name">' +
          escapeHtml(g.full_name || "Guest") +
          "</span>" +
          '<span class="diet-guest-row__badge">' +
          escapeHtml(dietLabel) +
          "</span>" +
          "</div>" +
          '<div class="diet-guest-row__meta">' +
          escapeHtml(partyText) +
          "</div>" +
          (parsedNote.note
            ? '<div class="diet-guest-row__note">' + escapeHtml(parsedNote.note) + "</div>"
            : "") +
          "</div>" +
          '<div class="diet-guest-row__actions">' +
          tableBtnHtml +
          '<button type="button" class="diet-edit-btn js-diet-edit-group" data-group-id="' +
          escapeHtml(grp.id) +
          '">Edit</button>' +
          "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  function openDietaryModal() {
    if (!dietaryModal) return;
    activeDietaryFilter = "all";
    renderDietaryModal();
    dietaryModal.hidden = false;
  }

  function showFloorplanHoverTip(tableId) {
    if (!floorplanHoverTip || !tableId) return;
    const tb = getTableMeta(tableId);
    if (!tb) return;
    const seatedEntries = getSeatedGuestsForTable(tb.id);
    const label = tableLabels[tb.id] || "";
    const dietList = seatedEntries
      .filter(function (e) {
        return e.guest.dietary && e.guest.dietary !== "none";
      })
      .map(function (e) {
        return e.guest.full_name + " (" + (DIETARY_LABELS[e.guest.dietary] || e.guest.dietary) + ")";
      });
    const namesHtml = seatedEntries.length
      ? seatedEntries
          .slice(0, 12)
          .map(function (e) {
            return escapeHtml(e.guest.full_name);
          })
          .join(", ") +
        (seatedEntries.length > 12 ? " +" + (seatedEntries.length - 12) + " more" : "")
      : "Open — " + tb.capacity + " seats available";

    floorplanHoverTip.innerHTML =
      '<div class="fp-hover-tip__head">' +
      '<span class="fp-hover-tip__title">' +
      escapeHtml(tb.display) +
      "</span>" +
      '<span class="fp-hover-tip__occ">' +
      seatedEntries.length +
      "/" +
      tb.capacity +
      "</span>" +
      "</div>" +
      (label ? '<div class="fp-hover-tip__label">' + escapeHtml(label) + "</div>" : "") +
      '<div class="fp-hover-tip__guests">' +
      namesHtml +
      "</div>" +
      (dietList.length
        ? '<div class="fp-hover-tip__diets">Diets: ' + escapeHtml(dietList.slice(0, 3).join(" · ")) + (dietList.length > 3 ? " +" + (dietList.length - 3) : "") + "</div>"
        : "");

    const clampedX = Math.max(18, Math.min(82, tb.x));
    const showBelow = tb.y < 34;
    floorplanHoverTip.classList.toggle("is-below", showBelow);
    floorplanHoverTip.style.left = clampedX + "%";
    floorplanHoverTip.style.top = (showBelow ? tb.y + 6 : tb.y - 6) + "%";
    floorplanHoverTip.hidden = false;
  }

  function hideFloorplanHoverTip() {
    if (floorplanHoverTip) floorplanHoverTip.hidden = true;
  }

  function renderSwapCandidates() {
    if (!swapModalList || !swapSourceGuestId) return;
    let sourceEntry = null;
    const allAttending = getAllAttendingGuests();
    allAttending.forEach(function (item) {
      if (item.guest.id === swapSourceGuestId) sourceEntry = item;
    });
    if (!sourceEntry) return;

    const srcTableId = sourceEntry.guest.table_id || null;
    const srcMeta = srcTableId ? getTableMeta(srcTableId) : null;
    if (swapModalSource) {
      swapModalSource.innerHTML =
        "Swapping <strong>" +
        escapeHtml(sourceEntry.guest.full_name) +
        "</strong> (" +
        escapeHtml(srcMeta ? srcMeta.display : "Unseated") +
        ") — choose who to trade seats with:";
    }

    const q = swapModalSearch ? swapModalSearch.value.trim().toLowerCase() : "";
    const candidates = allAttending
      .filter(function (item) {
        if (item.guest.id === swapSourceGuestId) return false;
        if ((item.guest.table_id || null) === srcTableId) return false;
        if (!q) return true;
        const tMeta = item.guest.table_id ? getTableMeta(item.guest.table_id) : null;
        const hay = (
          (item.guest.full_name || "") +
          " " +
          (item.group.group_name || "") +
          " " +
          (tMeta ? tMeta.display + " " + tMeta.name : "unseated") +
          " " +
          (item.guest.table_id ? tableLabels[item.guest.table_id] || "" : "")
        ).toLowerCase();
        return hay.indexOf(q) !== -1;
      })
      .sort(function (a, b) {
        const ta = a.guest.table_id ? 0 : 1;
        const tb = b.guest.table_id ? 0 : 1;
        if (ta !== tb) return ta - tb;
        return (a.guest.full_name || "").localeCompare(b.guest.full_name || "");
      });

    if (!candidates.length) {
      swapModalList.innerHTML =
        '<div class="dietary-modal__empty">No matching guests on other tables found.</div>';
      return;
    }

    swapModalList.innerHTML = candidates
      .map(function (item) {
        const g = item.guest;
        const grp = item.group;
        const tMeta = g.table_id ? getTableMeta(g.table_id) : null;
        const tText = tMeta ? tMeta.display : "Unseated";
        return (
          '<button type="button" class="swap-candidate-btn js-confirm-swap" data-target-guest-id="' +
          escapeHtml(g.id) +
          '">' +
          '<div><span class="swap-candidate-btn__name">' +
          escapeHtml(g.full_name) +
          '</span><span class="swap-candidate-btn__sub">' +
          escapeHtml(grp.group_name || "Individual RSVP") +
          "</span></div>" +
          '<div class="swap-candidate-btn__right">' +
          '<span class="swap-candidate-btn__table">' +
          escapeHtml(tText) +
          '</span><span class="swap-candidate-btn__cta">Swap &#8644;</span></div></button>'
        );
      })
      .join("");
  }

  function openSwapModal(guestId) {
    if (!swapPersonModal || !guestId) return;
    swapSourceGuestId = guestId;
    if (swapModalSearch) swapModalSearch.value = "";
    renderSwapCandidates();
    swapPersonModal.hidden = false;
    if (swapModalSearch) swapModalSearch.focus();
  }

  function parseWishPhotoAndText(raw) {
    const str = String(raw || "");
    const m = str.match(/__PHOTO__(data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+)__ENDPHOTO__/);
    if (!m) return { text: str.trim(), photo: "" };
    return { text: str.replace(m[0], "").trim(), photo: m[1] };
  }

  async function toggleHideWish(wishId) {
    if (!wishId) return;
    const idStr = String(wishId);
    const wasHidden = hiddenWishIds.has(idStr);
    if (wasHidden) {
      hiddenWishIds.delete(idStr);
    } else {
      hiddenWishIds.add(idStr);
    }
    renderKPIs();
    renderWishesModeration();

    const arr = Array.from(hiddenWishIds);
    if (IS_SUPABASE_LIVE) {
      try {
        await supabaseFetch("table_labels?on_conflict=table_id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: {
            table_id: SETTING_HIDDEN_WISHES_KEY,
            label: JSON.stringify(arr),
            updated_at: new Date().toISOString(),
          },
        });
        showToast(wasHidden ? "Wish restored to live Wishes Wall." : "Wish hidden from live Wishes Wall.");
      } catch (e) {
        showToast("Could not save wish visibility to Supabase.");
      }
    }
  }

  function renderWishesModeration() {
    if (!wishesAdminListEl) return;
    const q = wishesSearch.trim().toLowerCase();
    const filtered = adminWishes.filter(function (w) {
      if (!w) return false;
      const isHidden = hiddenWishIds.has(String(w.id || ""));
      if (wishesFilter === "visible" && isHidden) return false;
      if (wishesFilter === "hidden" && !isHidden) return false;
      if (q) {
        const parsed = parseWishPhotoAndText(w.message);
        const hay = ((w.author || "Anonymous") + " " + parsed.text).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (!filtered.length) {
      wishesAdminListEl.innerHTML =
        '<div class="dietary-modal__empty">No wishes match this filter.</div>';
      return;
    }

    wishesAdminListEl.innerHTML = filtered
      .map(function (w) {
        const idStr = String(w.id || "");
        const isHidden = hiddenWishIds.has(idStr);
        const parsed = parseWishPhotoAndText(w.message);
        const author = w.is_anonymous || !w.author ? "Anonymous" : w.author;
        const dateStr = formatSgtDate(w.created_at);
        return (
          '<article class="wish-mod-card' +
          (isHidden ? " is-hidden-wish" : "") +
          '">' +
          '<div class="wish-mod-card__body">' +
          (parsed.photo
            ? '<img class="wish-mod-card__thumb" src="' + parsed.photo + '" alt="Wish photo" />'
            : "") +
          '<p class="wish-mod-card__msg">' +
          escapeHtml(parsed.text || "(Photo only)") +
          "</p></div>" +
          '<div class="wish-mod-card__foot">' +
          '<div class="wish-mod-card__meta">' +
          '<span class="wish-mod-card__author">' +
          escapeHtml(author) +
          (isHidden ? " · Hidden" : "") +
          "</span>" +
          '<span class="wish-mod-card__date">' +
          escapeHtml(dateStr) +
          "</span></div>" +
          '<button type="button" class="wish-mod-toggle-btn js-toggle-hide-wish' +
          (isHidden ? " is-restore" : "") +
          '" data-wish-id="' +
          escapeHtml(idStr) +
          '">' +
          (isHidden ? "Restore" : "Hide") +
          "</button></div></article>"
        );
      })
      .join("");
  }

  function renderAll() {
    renderKPIs();
    renderSeatFinderToggle();
    renderFloorplanTables();
    renderPartySidebar();
    renderTableInspector();
    renderGuestTracker();
    renderCheckinView();
    renderWishesModeration();
    if (dietaryModal && !dietaryModal.hidden) {
      renderDietaryModal();
    }
  }

  // --------------------------------------------------------------------------
  // Export CSV for Andaz Singapore Banquet Coordinator
  // --------------------------------------------------------------------------
  function exportCsv() {
    const rows = [
      ["Table", "Table Label", "Party Group", "Side", "Guest Name", "Attendance", "Dietary", "Contact", "Notes"],
    ];

    const all = [];
    groups.forEach(function (grp) {
      (grp.guests || []).forEach(function (g) {
        all.push({ group: grp, guest: g });
      });
    });

    all.sort(function (a, b) {
      const ta = a.guest.table_id || "ZZZ";
      const tb = b.guest.table_id || "ZZZ";
      if (ta !== tb) return ta.localeCompare(tb, undefined, { numeric: true });
      return (a.group.group_name || "").localeCompare(b.group.group_name || "");
    });

    all.forEach(function (item) {
      const tId = item.guest.table_id || "";
      const tMeta = tId ? getTableMeta(tId) : null;
      const parsed = parseGroupSideAndNote(item.group.notes);
      rows.push([
        tMeta ? tMeta.display : item.group.attending ? "Unseated" : "Declined",
        tId ? tableLabels[tId] || "" : "",
        item.group.group_name || "",
        parsed.side || "",
        item.guest.full_name || "",
        item.group.attending ? "Attending" : "Declined",
        DIETARY_LABELS[item.guest.dietary] || item.guest.dietary || "Standard",
        item.group.primary_contact || "",
        parsed.note || "—",
      ]);
    });

    const csv =
      "\uFEFF" +
      rows
        .map(function (cols) {
          return cols
            .map(function (val) {
              return '"' + String(val || "").replace(/"/g, '""') + '"';
            })
            .join(",");
        })
        .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "seah-yi-charlene-andaz-seating-plan.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast("Exported seating plan CSV for Andaz by Hyatt.");
  }

  function escapeXmlCell(val) {
    return String(val == null ? "" : val)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function buildExcelWorksheetXml(sheetName, headers, rows, colWidths) {
    const colsXml = (colWidths || [])
      .map(function (w) {
        return '<Column ss:AutoFitWidth="0" ss:Width="' + w + '"/>';
      })
      .join("");

    const headerCells = headers
      .map(function (h) {
        return '<Cell ss:StyleID="Header"><Data ss:Type="String">' + escapeXmlCell(h) + "</Data></Cell>";
      })
      .join("");

    const bodyRows = rows
      .map(function (cols) {
        const cells = cols
          .map(function (val) {
            const isNum = typeof val === "number" && Number.isFinite(val);
            const type = isNum ? "Number" : "String";
            return '<Cell ss:StyleID="Cell"><Data ss:Type="' + type + '">' + escapeXmlCell(val) + "</Data></Cell>";
          })
          .join("");
        return "<Row>" + cells + "</Row>";
      })
      .join("\n");

    return (
      '<Worksheet ss:Name="' +
      escapeXmlCell(sheetName) +
      '">' +
      "<Table>" +
      colsXml +
      '<Row ss:Height="24">' +
      headerCells +
      "</Row>" +
      bodyRows +
      "</Table>" +
      "</Worksheet>"
    );
  }

  function exportExcel() {
    const data = buildSheetExportPayload();
    const rsvpHeaders = [
      "RSVP Date (SGT)",
      "Party / Group",
      "Side",
      "Guest Name",
      "Status",
      "Dietary",
      "Glasshouse Table",
      "Table Label",
      "Contact",
      "Notes",
    ];
    const excelRsvpRows = data.rsvpRows.map(function (row) {
      const parsed = parseGroupSideAndNote(row[8]);
      return [
        row[0],
        row[1],
        parsed.side || "—",
        row[2],
        row[3],
        row[4],
        row[5],
        row[6],
        row[7],
        parsed.note || "—",
      ];
    });
    const tableHeaders = [
      "Glasshouse Table",
      "Table Label",
      "Seated",
      "Capacity",
      "Open Seats",
      "Dietary Summary",
      "Seated Guests",
    ];

    const workbookXml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<?mso-application progid="Excel.Sheet"?>\n' +
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\n' +
      ' xmlns:o="urn:schemas-microsoft-com:office:office"\n' +
      ' xmlns:x="urn:schemas-microsoft-com:office:excel"\n' +
      ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n' +
      "<Styles>\n" +
      '  <Style ss:ID="Default" ss:Name="Normal"><Font ss:FontName="Calibri" ss:Size="11"/></Style>\n' +
      '  <Style ss:ID="Header"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#253B61" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>\n' +
      '  <Style ss:ID="Cell"><Alignment ss:Vertical="Center" ss:WrapText="1"/></Style>\n' +
      "</Styles>\n" +
      buildExcelWorksheetXml("RSVPs & Seating", rsvpHeaders, excelRsvpRows, [120, 150, 100, 140, 85, 120, 110, 130, 155, 200]) +
      "\n" +
      buildExcelWorksheetXml("Table Summary", tableHeaders, data.tableRows, [120, 150, 65, 75, 80, 170, 320]) +
      "\n</Workbook>";

    const blob = new Blob([workbookXml], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "seah-yi-charlene-andaz-seating-plan.xls";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast("Exported 2-tab Excel workbook (RSVPs & Table Summary).");
  }

  // --------------------------------------------------------------------------
  // Google Sheet Copy (TSV) & Live Apps Script Sync
  // --------------------------------------------------------------------------
  function getSavedSheetsWebhook() {
    try {
      const local = localStorage.getItem(SHEETS_WEBHOOK_KEY);
      if (local && local.trim()) return local.trim();
    } catch (e) {
      // ignore
    }
    return String(CONFIG.GOOGLE_SHEETS_WEBHOOK_URL || "").trim();
  }

  function getSavedSheetUrl() {
    try {
      const local = localStorage.getItem(SHEETS_URL_KEY);
      if (local && local.trim()) return local.trim();
    } catch (e) {
      // ignore
    }
    return String(CONFIG.GOOGLE_SHEET_URL || "").trim();
  }

  function buildSheetExportPayload() {
    const all = [];
    groups.forEach(function (grp) {
      (grp.guests || []).forEach(function (g) {
        all.push({ group: grp, guest: g });
      });
    });

    // Sort chronologically (oldest -> newest) so live appended RSVPs at the bottom stay in exact order
    all.sort(function (a, b) {
      const ta = a.group.created_at ? new Date(a.group.created_at).getTime() : 0;
      const tb = b.group.created_at ? new Date(b.group.created_at).getTime() : 0;
      if (ta !== tb) return ta - tb;
      return (a.group.group_name || "").localeCompare(b.group.group_name || "");
    });

    const rsvpRows = all.map(function (item) {
      const tId = item.guest.table_id || "";
      const tMeta = tId ? getTableMeta(tId) : null;
      return [
        formatSgtDate(item.group.created_at),
        item.group.group_name || "",
        item.guest.full_name || "",
        item.group.attending ? "Attending" : "Declined",
        DIETARY_LABELS[item.guest.dietary] || item.guest.dietary || "Standard",
        tMeta ? tMeta.display : item.group.attending ? "Unseated" : "Declined",
        tId ? tableLabels[tId] || "" : "",
        item.group.primary_contact || "",
        item.group.notes || "",
      ];
    });

    const tableRows = GLASSHOUSE_TABLES.map(function (tb) {
      const entries = getSeatedGuestsForTable(tb.id);
      const dietMap = {};
      entries.forEach(function (e) {
        const d = e.guest.dietary;
        if (d && d !== "none") {
          dietMap[d] = (dietMap[d] || 0) + 1;
        }
      });
      const dietSummary = Object.keys(dietMap)
        .map(function (k) {
          return dietMap[k] + "x " + (DIETARY_LABELS[k] || k);
        })
        .join(", ");
      const names = entries
        .map(function (e) {
          return e.guest.full_name;
        })
        .join(", ");
      return [
        tb.display,
        tableLabels[tb.id] || "",
        entries.length,
        tb.capacity,
        Math.max(0, tb.capacity - entries.length),
        dietSummary || "Standard",
        names || "—",
      ];
    });

    return { rsvpRows: rsvpRows, tableRows: tableRows };
  }

  async function copyForGoogleSheets() {
    const header = [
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
    const data = buildSheetExportPayload();
    const tsv = [header]
      .concat(data.rsvpRows)
      .map(function (cols) {
        return cols
          .map(function (val) {
            return String(val == null ? "" : val).replace(/[\t\r\n]+/g, " ");
          })
          .join("\t");
      })
      .join("\n");

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(tsv);
      } else {
        const ta = document.createElement("textarea");
        ta.value = tsv;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast("Copied " + data.rsvpRows.length + " guests! Paste into cell A1 in Google Sheets.");
    } catch (err) {
      showToast("Could not access clipboard — use Download CSV instead.");
    }
  }

  function updateOpenSheetLink(url) {
    if (!openSheetLink) return;
    if (url) {
      openSheetLink.href = url;
      openSheetLink.textContent = "Open Google Sheet \u2197";
    } else {
      openSheetLink.href = "https://sheets.new";
      openSheetLink.textContent = "New Google Sheet \u2197";
    }
  }

  function openSheetsModal() {
    if (!sheetsModal) return;
    const webhook = getSavedSheetsWebhook();
    const sheetUrl = getSavedSheetUrl();
    if (sheetsWebhookInput) sheetsWebhookInput.value = webhook;
    if (sheetsUrlInput) sheetsUrlInput.value = sheetUrl;
    updateOpenSheetLink(sheetUrl);
    sheetsModal.hidden = false;
  }

  async function syncToGoogleSheet(webhookUrl, sheetUrl) {
    const cleanWebhook = String(webhookUrl || "").trim();
    const cleanSheet = String(sheetUrl || "").trim();

    try {
      if (cleanWebhook) localStorage.setItem(SHEETS_WEBHOOK_KEY, cleanWebhook);
      else localStorage.removeItem(SHEETS_WEBHOOK_KEY);
      if (cleanSheet) localStorage.setItem(SHEETS_URL_KEY, cleanSheet);
      else localStorage.removeItem(SHEETS_URL_KEY);
    } catch (e) {
      // ignore
    }
    updateOpenSheetLink(cleanSheet);

    if (!cleanWebhook) {
      showToast("Saved! Paste your Apps Script /exec URL to enable 1-click live sync.");
      return;
    }

    if (!hasLoadedLiveData) {
      showToast("Guest list hasn't loaded yet, so nothing was synced.");
      return;
    }

    const payload = buildSheetExportPayload();
    if (syncSheetsBtn) {
      syncSheetsBtn.disabled = true;
      syncSheetsBtn.textContent = "Syncing...";
    }

    try {
      const res = await fetch(cleanWebhook, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          mode: "full_sync",
          key: sheetsSyncKey,
          rsvpRows: payload.rsvpRows,
          tableRows: payload.tableRows,
        }),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      let json = null;
      try {
        json = await res.json();
      } catch (e) {
        // opaque / plain response
      }
      if (json && json.ok === false) {
        showToast(
          json.error === "bad_key"
            ? "Google Sheet refused the sync: its SYNC_KEY is missing or doesn't match."
            : "Google Sheet reported an error, so nothing was synced."
        );
        return;
      }
      if (json && json.sheetUrl && !cleanSheet) {
        try {
          localStorage.setItem(SHEETS_URL_KEY, json.sheetUrl);
        } catch (e) {
          // ignore
        }
        if (sheetsUrlInput) sheetsUrlInput.value = json.sheetUrl;
        updateOpenSheetLink(json.sheetUrl);
      }
      showToast("Synced " + payload.rsvpRows.length + " guests & 20 tables to Google Sheet!");
    } catch (err) {
      showToast("Could not reach Apps Script URL. Check deployment is set to 'Anyone'.");
    } finally {
      if (syncSheetsBtn) {
        syncSheetsBtn.disabled = false;
        syncSheetsBtn.textContent = "Force Re-sync";
      }
    }
  }

  let autoSheetSyncTimer = null;
  function scheduleAutoSheetSync() {
    const webhook = getSavedSheetsWebhook();
    if (!webhook || !hasLoadedLiveData) return;
    if (autoSheetSyncTimer) clearTimeout(autoSheetSyncTimer);
    autoSheetSyncTimer = setTimeout(async function () {
      autoSheetSyncTimer = null;
      try {
        const payload = buildSheetExportPayload();
        await fetch(webhook, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            mode: "full_sync",
            key: sheetsSyncKey,
            rsvpRows: payload.rsvpRows,
            tableRows: payload.tableRows,
          }),
        });
      } catch (e) {
        // Silent background retry via manual Sync Now if offline
      }
    }, 1800);
  }

  // --------------------------------------------------------------------------
  // Add / Edit Party Modal Helpers
  // --------------------------------------------------------------------------
  function parseAdminDietary(raw) {
    const str = String(raw || "none").trim();
    if (!str || str === "none") return { code: "none", detail: "" };
    if (/^allergy\s*:/i.test(str)) {
      return { code: "allergy", detail: str.replace(/^allergy\s*:\s*/i, "").trim() };
    }
    if (/^special diet\s*:/i.test(str)) {
      return { code: "other", detail: str.replace(/^special diet\s*:\s*/i, "").trim() };
    }
    if (["vegetarian", "halal", "seafood", "kids", "allergy", "other"].indexOf(str) !== -1) {
      return { code: str, detail: "" };
    }
    return { code: "other", detail: str };
  }

  function composeAdminDietary(code, detail) {
    const c = String(code || "none").trim();
    const d = String(detail || "").trim();
    if (c === "allergy") return d ? "Allergy: " + d : "allergy";
    if (c === "other") return d ? "Special Diet: " + d : "other";
    return c || "none";
  }

  function appendManualGuestRow(nameVal, dietaryVal, guestId, tableId) {
    const row = document.createElement("div");
    row.className = "mp-guest-row";
    if (guestId) row.setAttribute("data-guest-id", guestId);
    if (tableId) row.setAttribute("data-table-id", tableId);
    const parsedDiet = parseAdminDietary(dietaryVal);
    row.innerHTML =
      '<input type="text" class="mp-guest-name" required placeholder="Guest full name" value="' +
      escapeHtml(nameVal || "") +
      '" />' +
      '<select class="mp-guest-diet">' +
      '<option value="none">Standard Menu</option>' +
      '<option value="vegetarian">Vegetarian</option>' +
      '<option value="halal">Halal / No Pork</option>' +
      '<option value="seafood">Seafood Allergy</option>' +
      '<option value="kids">Kids Meal / Baby Chair</option>' +
      '<option value="allergy">Allergy (specify)</option>' +
      '<option value="other">Special Diet / Other (specify)</option>' +
      "</select>" +
      '<button type="button" class="unseat-btn js-remove-mp-row" aria-label="Remove guest">&times;</button>' +
      '<input type="text" class="mp-guest-diet-detail" maxlength="140" value="' +
      escapeHtml(parsedDiet.detail) +
      '" hidden />';
    const dietSelect = row.querySelector(".mp-guest-diet");
    const dietDetail = row.querySelector(".mp-guest-diet-detail");
    function syncDetail(shouldFocus) {
      const v = dietSelect.value;
      const show = v === "allergy" || v === "other";
      dietDetail.hidden = !show;
      if (show) {
        dietDetail.placeholder =
          v === "allergy"
            ? "Allergy to what? (e.g. peanuts, shellfish, dairy)"
            : "What kind of special diet? (e.g. vegan, gluten-free)";
        if (shouldFocus) dietDetail.focus();
      } else {
        dietDetail.value = "";
      }
    }
    dietSelect.value = parsedDiet.code;
    syncDetail(false);
    dietSelect.addEventListener("change", function () {
      syncDetail(true);
    });
    mpGuestRows.appendChild(row);
  }

  function openAddPartyModal() {
    editingGroupId = null;
    if (addPartyEyebrow) addPartyEyebrow.textContent = "Manual Entry";
    if (addPartyTitle) addPartyTitle.textContent = "Add Party / Household";
    if (addPartySubmitBtn) addPartySubmitBtn.textContent = "Save Party";
    if (mpTableLabel) mpTableLabel.textContent = "Assign to Table (optional)";
    mpGroupName.value = "";
    mpContact.value = "";
    mpStatus.value = "yes";
    mpNotes.value = "";
    mpTable.innerHTML = buildTableOptionsHtml("");
    mpGuestRows.innerHTML = "";
    appendManualGuestRow("", "none", "", "");
    appendManualGuestRow("", "none", "", "");
    addPartyModal.hidden = false;
    mpGroupName.focus();
  }

  function openEditPartyModal(groupId) {
    const grp = groups.find(function (g) {
      return g.id === groupId;
    });
    if (!grp) return;

    editingGroupId = grp.id;
    if (addPartyEyebrow) addPartyEyebrow.textContent = "Edit Party & Guests";
    if (addPartyTitle) addPartyTitle.textContent = "Edit " + (grp.group_name || "Party");
    if (addPartySubmitBtn) addPartySubmitBtn.textContent = "Save Changes";
    if (mpTableLabel) mpTableLabel.textContent = "Default Table for Newly Added Guests";

    mpGroupName.value = grp.group_name || "";
    mpContact.value = grp.primary_contact || "";
    mpStatus.value = grp.attending ? "yes" : "no";
    mpNotes.value = grp.notes || "";

    const firstSeatedTable = (grp.guests || []).find(function (g) {
      return Boolean(g.table_id);
    });
    mpTable.innerHTML = buildTableOptionsHtml(firstSeatedTable ? firstSeatedTable.table_id : "");

    mpGuestRows.innerHTML = "";
    const members = Array.isArray(grp.guests) && grp.guests.length ? grp.guests : [{ full_name: "", dietary: "none" }];
    members.forEach(function (g) {
      appendManualGuestRow(g.full_name || "", g.dietary || "none", g.id || "", g.table_id || "");
    });

    addPartyModal.hidden = false;
    mpGroupName.focus();
  }

  // --------------------------------------------------------------------------
  // Event Listeners
  // --------------------------------------------------------------------------
  function unlockAdmin() {
    adminGate.hidden = true;
    adminApp.hidden = false;

    if (IS_SUPABASE_LIVE) {
      dbStatusBtn.classList.add("is-live");
      dbStatusLabel.textContent = "Supabase Live";
      resetDemoBtn.hidden = true;
      supabaseStatusCopy.innerHTML =
        "Connected live to <strong>Supabase</strong> (<code>" +
        escapeHtml(SUPABASE_URL) +
        "</code>). RSVPs, Wishes, and Glasshouse table assignments sync in real time across devices.";
    } else {
      dbStatusLabel.textContent = "Local Mode · Connect Supabase";
    }

    loadAllData();
    if (IS_SUPABASE_LIVE) loadSheetsSyncKey();

    if (autoRefreshTimer) clearInterval(autoRefreshTimer);
    if (IS_SUPABASE_LIVE) {
      autoRefreshTimer = setInterval(function () {
        const modalOpen =
          !addPartyModal.hidden ||
          !supabaseModal.hidden ||
          (sheetsModal && !sheetsModal.hidden) ||
          (banquetSheetModal && !banquetSheetModal.hidden) ||
          (dietaryModal && !dietaryModal.hidden) ||
          (swapPersonModal && !swapPersonModal.hidden);
        if (!document.hidden && !adminApp.hidden && !dragPayload && !modalOpen) {
          loadAllData();
        }
      }, 20000);
    }
  }

  function showGateError(message) {
    gateError.textContent = message || "";
    gateError.hidden = !message;
  }

  function lockAdmin(message) {
    if (autoRefreshTimer) {
      clearInterval(autoRefreshTimer);
      autoRefreshTimer = null;
    }
    if (autoSheetSyncTimer) {
      clearTimeout(autoSheetSyncTimer);
      autoSheetSyncTimer = null;
    }
    storeSession(null);

    // Take guest details off the page as well, not just out of sight
    hasLoadedLiveData = false;
    sheetsSyncKey = "";
    groups = [];
    tableLabels = getDefaultTableLabels();
    checkins = {};
    adminWishes = [];
    document.querySelectorAll(".modal-backdrop").forEach(function (el) {
      el.hidden = true;
    });
    renderAll();

    adminApp.hidden = true;
    adminGate.hidden = false;
    showGateError(message);
    gatePasscodeInput.value = "";
    (gateEmailInput.value ? gatePasscodeInput : gateEmailInput).focus();
  }

  async function logOut() {
    const token = authSession && authSession.access_token;
    lockAdmin();
    if (!token) return;
    try {
      // "local" ends only this device's login, not your partner's
      await authFetch("logout?scope=local", {}, token);
    } catch (e) {
      // ignore: this device has already forgotten the login
    }
  }

  async function logIn(email, password) {
    storeSession(await requestSession("password", { email: email, password: password }));
    let isAdmin = false;
    try {
      isAdmin = (await supabaseFetch("rpc/is_admin", { method: "POST", body: {} })) === true;
    } catch (err) {
      storeSession(null);
      throw err;
    }
    if (!isAdmin) {
      await logOut();
      showGateError("This login doesn't have access to the guest list.");
      return;
    }
    unlockAdmin();
  }

  gateForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    showGateError("");
    if (!IS_SUPABASE_LIVE) {
      unlockAdmin();
      return;
    }
    gateSubmitBtn.disabled = true;
    try {
      await logIn(gateEmailInput.value.trim(), gatePasscodeInput.value);
      gatePasscodeInput.value = "";
    } catch (err) {
      showGateError(
        err.status === 400
          ? "Incorrect email or password. Please try again."
          : err.status === 429
            ? "Too many attempts. Please wait a few minutes and try again."
            : "Could not log in right now. Please try again."
      );
      gatePasscodeInput.focus();
    } finally {
      gateSubmitBtn.disabled = false;
    }
  });

  if (!IS_SUPABASE_LIVE) {
    // Local demo mode has no database and only sample data, so no login
    gateEmailInput.closest(".gate-fields").hidden = true;
    gateEmailInput.required = false;
    gatePasscodeInput.required = false;
  }

  if (lockAdminBtn) {
    lockAdminBtn.addEventListener("click", logOut);
  }

  // Sidebar Workspace Tabs + Editorial Page Title Sync
  const adminPageTitleEl = document.getElementById("admin-page-title");
  const syncStatusTextEl = document.getElementById("sync-status-text");
  const VIEW_TITLES = {
    seating: "Glasshouse Seating Chart",
    tracker: "Guest & RSVP List",
    checkin: "Reception Check-in",
    wishes: "Wishes Wall Moderation",
  };

  function switchView(target) {
    activeView =
      target === "tracker"
        ? "tracker"
        : target === "checkin"
          ? "checkin"
          : target === "wishes"
            ? "wishes"
            : "seating";
    document.querySelectorAll(".js-admin-tab").forEach(function (b) {
      b.setAttribute("aria-selected", String(b.getAttribute("data-view") === activeView));
    });
    if (adminPageTitleEl) {
      adminPageTitleEl.textContent = VIEW_TITLES[activeView] || VIEW_TITLES.seating;
    }
    viewSeating.hidden = activeView !== "seating";
    viewTracker.hidden = activeView !== "tracker";
    if (viewCheckin) viewCheckin.hidden = activeView !== "checkin";
    if (viewWishes) viewWishes.hidden = activeView !== "wishes";
    if (activeView === "checkin" && checkinSearchInput) {
      checkinSearchInput.focus();
    }
    if (activeView === "wishes") {
      renderWishesModeration();
    }
  }

  document.querySelectorAll(".js-admin-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchView(btn.getAttribute("data-view"));
    });
  });

  // Clickable KPI Cards (jump straight to the matching view/filter)
  if (kpiAttendingCard) {
    kpiAttendingCard.addEventListener("click", function () {
      trackerFilter = "attending";
      document.querySelectorAll(".js-tracker-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === "attending");
      });
      renderGuestTracker();
      switchView("tracker");
    });
  }
  if (kpiSeatedCard) {
    kpiSeatedCard.addEventListener("click", function () {
      partyFilter = "seated";
      document.querySelectorAll(".js-party-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === "seated");
      });
      renderPartySidebar();
      switchView("seating");
    });
  }
  if (kpiUnseatedCard) {
    kpiUnseatedCard.addEventListener("click", function () {
      partyFilter = "unseated";
      document.querySelectorAll(".js-party-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === "unseated");
      });
      renderPartySidebar();
      switchView("seating");
    });
  }
  if (kpiGroupsCard) {
    kpiGroupsCard.addEventListener("click", function () {
      trackerFilter = "all";
      trackerMode = "grouped";
      document.querySelectorAll(".js-tracker-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === "all");
      });
      document.querySelectorAll(".js-tracker-mode").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-mode") === "grouped");
      });
      renderGuestTracker();
      switchView("tracker");
    });
  }
  if (kpiDeclinedCard) {
    kpiDeclinedCard.addEventListener("click", function () {
      trackerFilter = "declined";
      document.querySelectorAll(".js-tracker-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === "declined");
      });
      renderGuestTracker();
      switchView("tracker");
    });
  }

  // Groom / Bride side filter pills (Sidebar + Guest List)
  document.querySelectorAll(".js-party-side-filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      partySideFilter = btn.getAttribute("data-side") || "all";
      document.querySelectorAll(".js-party-side-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-side") === partySideFilter);
      });
      renderPartySidebar();
    });
  });

  document.querySelectorAll(".js-tracker-side-filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      trackerSideFilter = btn.getAttribute("data-side") || "all";
      document.querySelectorAll(".js-tracker-side-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-side") === trackerSideFilter);
      });
      renderGuestTracker();
    });
  });

  // Floorplan hover preview tooltip
  if (floorplanTablesLayer) {
    floorplanTablesLayer.addEventListener("mouseover", function (event) {
      const tb = event.target.closest(".fp-table");
      if (tb) showFloorplanHoverTip(tb.getAttribute("data-table-id"));
    });
    floorplanTablesLayer.addEventListener("mouseout", function (event) {
      if (!event.relatedTarget || !event.relatedTarget.closest || !event.relatedTarget.closest(".fp-table")) {
        hideFloorplanHoverTip();
      }
    });
    floorplanTablesLayer.addEventListener("focusin", function (event) {
      const tb = event.target.closest(".fp-table");
      if (tb) showFloorplanHoverTip(tb.getAttribute("data-table-id"));
    });
    floorplanTablesLayer.addEventListener("focusout", function () {
      hideFloorplanHoverTip();
    });
  }

  // Swap Person modal events
  if (inspectorGuestListEl) {
    inspectorGuestListEl.addEventListener("click", function (event) {
      const swapBtn = event.target.closest(".js-swap-guest");
      if (!swapBtn) return;
      const gId = swapBtn.getAttribute("data-guest-id");
      if (gId) openSwapModal(gId);
    });
  }

  if (swapModalSearch) {
    swapModalSearch.addEventListener("input", renderSwapCandidates);
  }

  if (swapModalList) {
    swapModalList.addEventListener("click", async function (event) {
      const btn = event.target.closest(".js-confirm-swap");
      if (!btn || !swapSourceGuestId) return;
      const targetId = btn.getAttribute("data-target-guest-id");
      const srcId = swapSourceGuestId;
      swapSourceGuestId = null;
      if (swapPersonModal) swapPersonModal.hidden = true;
      await swapTwoGuests(srcId, targetId);
    });
  }

  // Wishes Wall moderation events
  document.querySelectorAll(".js-wishes-filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      wishesFilter = btn.getAttribute("data-filter") || "visible";
      document.querySelectorAll(".js-wishes-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === wishesFilter);
      });
      renderWishesModeration();
    });
  });

  if (wishesAdminSearchInput) {
    wishesAdminSearchInput.addEventListener("input", function () {
      wishesSearch = wishesAdminSearchInput.value;
      renderWishesModeration();
    });
  }

  if (wishesAdminListEl) {
    wishesAdminListEl.addEventListener("click", function (event) {
      const btn = event.target.closest(".js-toggle-hide-wish");
      if (!btn) return;
      toggleHideWish(btn.getAttribute("data-wish-id"));
    });
  }

  // Automatic background sync every 30s + on tab focus (no manual Refresh needed)
  let autoSyncBusy = false;
  async function runQuietAutoSync() {
    if (!IS_SUPABASE_LIVE || autoSyncBusy || !adminApp || adminApp.hidden) return;
    // Pause while a modal is open so we don't disrupt typing
    if (document.querySelector(".modal-backdrop:not([hidden])")) return;
    autoSyncBusy = true;
    try {
      await loadState();
      renderAll();
      if (syncStatusTextEl) {
        const nowStr = new Date().toLocaleTimeString("en-SG", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
        syncStatusTextEl.textContent = "Auto-synced · " + nowStr;
      }
    } catch (e) {
      // ignore transient offline hiccups
    } finally {
      autoSyncBusy = false;
    }
  }
  setInterval(runQuietAutoSync, 30000);
  window.addEventListener("focus", runQuietAutoSync);

  // Party Sidebar Filter & Search
  document.querySelectorAll(".js-party-filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      partyFilter = btn.getAttribute("data-filter") || "unseated";
      document.querySelectorAll(".js-party-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === partyFilter);
      });
      renderPartySidebar();
    });
  });

  partySearchInput.addEventListener("input", function () {
    partySearch = partySearchInput.value;
    renderPartySidebar();
    renderFloorplanTables();
  });

  // Floorplan Click + Drag-and-Drop Targets
  floorplanTablesLayer.addEventListener("click", function (event) {
    const tb = event.target.closest(".fp-table");
    if (!tb) return;
    selectedTableId = tb.getAttribute("data-table-id");
    renderFloorplanTables();
    renderPartySidebar();
    renderTableInspector();
  });

  floorplanTablesLayer.addEventListener("dragover", function (event) {
    const tb = event.target.closest(".fp-table");
    if (!tb) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    floorplanTablesLayer.querySelectorAll(".fp-table.is-drop-target").forEach(function (el) {
      if (el !== tb) el.classList.remove("is-drop-target");
    });
    tb.classList.add("is-drop-target");
  });

  floorplanTablesLayer.addEventListener("dragleave", function (event) {
    const tb = event.target.closest(".fp-table");
    if (tb) tb.classList.remove("is-drop-target");
  });

  floorplanTablesLayer.addEventListener("drop", function (event) {
    const tb = event.target.closest(".fp-table");
    floorplanTablesLayer.querySelectorAll(".fp-table.is-drop-target").forEach(function (el) {
      el.classList.remove("is-drop-target");
    });
    if (!tb || !dragPayload) return;
    event.preventDefault();
    const targetTableId = tb.getAttribute("data-table-id");
    if (dragPayload.kind === "group") {
      assignWholePartyToTable(dragPayload.groupId, targetTableId);
    } else if (dragPayload.kind === "guest") {
      assignGuestsToTable([dragPayload.guestId], targetTableId);
    }
    dragPayload = null;
  });

  // Party Sidebar Drag Start + 1-Click Seat Buttons
  partyListEl.addEventListener("dragstart", function (event) {
    if (event.target.closest("button, select, input, a")) {
      event.preventDefault();
      return;
    }
    const guestEl = event.target.closest("[data-drag-kind='guest']");
    const groupEl = event.target.closest("[data-drag-kind='group']");
    if (guestEl) {
      dragPayload = {
        kind: "guest",
        groupId: guestEl.getAttribute("data-group-id"),
        guestId: guestEl.getAttribute("data-guest-id"),
      };
      event.dataTransfer.setData("text/plain", dragPayload.guestId);
    } else if (groupEl) {
      dragPayload = {
        kind: "group",
        groupId: groupEl.getAttribute("data-group-id"),
      };
      const cardEl = groupEl.closest(".party-card");
      if (cardEl) cardEl.classList.add("is-dragging");
      event.dataTransfer.setData("text/plain", dragPayload.groupId);
    }
  });

  partyListEl.addEventListener("dragend", function () {
    dragPayload = null;
    partyListEl.querySelectorAll(".is-dragging").forEach(function (el) {
      el.classList.remove("is-dragging");
    });
    floorplanTablesLayer.querySelectorAll(".is-drop-target").forEach(function (el) {
      el.classList.remove("is-drop-target");
    });
  });

  partyListEl.addEventListener("click", function (event) {
    const editBtn = event.target.closest(".js-edit-party");
    if (editBtn) {
      event.stopPropagation();
      openEditPartyModal(editBtn.getAttribute("data-group-id"));
      return;
    }
    const seatPartyBtn = event.target.closest(".js-seat-party");
    if (seatPartyBtn) {
      assignWholePartyToTable(seatPartyBtn.getAttribute("data-group-id"), selectedTableId);
      return;
    }
    const unseatPartyBtn = event.target.closest(".js-unseat-party");
    if (unseatPartyBtn) {
      assignWholePartyToTable(unseatPartyBtn.getAttribute("data-group-id"), null);
      return;
    }
    const seatSingleBtn = event.target.closest(".js-seat-single");
    if (seatSingleBtn) {
      assignGuestsToTable([seatSingleBtn.getAttribute("data-guest-id")], selectedTableId);
    }
  });

  // Right Table Inspector Events
  tableNicknameInput.addEventListener("input", function () {
    saveTableLabel(selectedTableId, tableNicknameInput.value.trim());
  });

  unseatTableBtn.addEventListener("click", function () {
    const ids = getSeatedGuestsForTable(selectedTableId).map(function (e) {
      return e.guest.id;
    });
    if (ids.length) assignGuestsToTable(ids, null);
  });

  document.addEventListener("change", function (event) {
    const moveSel = event.target.closest(".js-move-guest");
    if (!moveSel) return;
    const guestId = moveSel.getAttribute("data-guest-id");
    const destTable = moveSel.value || null;
    assignGuestsToTable([guestId], destTable);
  });

  document.addEventListener("click", function (event) {
    const unseatBtn = event.target.closest(".js-unseat-guest");
    if (unseatBtn) {
      assignGuestsToTable([unseatBtn.getAttribute("data-guest-id")], null);
      return;
    }
    const editPartyBtn = event.target.closest(".js-edit-party");
    if (editPartyBtn) {
      openEditPartyModal(editPartyBtn.getAttribute("data-group-id"));
      return;
    }
    const delPartyBtn = event.target.closest(".js-delete-party");
    if (delPartyBtn) {
      deleteParty(delPartyBtn.getAttribute("data-group-id"));
    }
  });

  // Tracker Filters & Mode
  document.querySelectorAll(".js-tracker-filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      trackerFilter = btn.getAttribute("data-filter") || "all";
      document.querySelectorAll(".js-tracker-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === trackerFilter);
      });
      renderGuestTracker();
    });
  });

  document.querySelectorAll(".js-tracker-mode").forEach(function (btn) {
    btn.addEventListener("click", function () {
      trackerMode = btn.getAttribute("data-mode") === "flat" ? "flat" : "grouped";
      document.querySelectorAll(".js-tracker-mode").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-mode") === trackerMode);
      });
      renderGuestTracker();
    });
  });

  trackerSearchInput.addEventListener("input", function () {
    trackerSearch = trackerSearchInput.value;
    renderGuestTracker();
  });

  // Header & Modal Actions
  exportCsvBtn.addEventListener("click", exportCsv);
  addPartyBtn.addEventListener("click", openAddPartyModal);
  dbStatusBtn.addEventListener("click", function () {
    supabaseModal.hidden = false;
  });

  if (refreshDataBtn) {
    refreshDataBtn.addEventListener("click", async function () {
      refreshDataBtn.disabled = true;
      refreshDataBtn.textContent = "Syncing...";
      try {
        await loadAllData();
        showToast("Refreshed latest RSVPs.");
      } finally {
        refreshDataBtn.disabled = false;
        refreshDataBtn.textContent = "Refresh";
      }
    });
  }

  if (googleSheetBtn) {
    googleSheetBtn.addEventListener("click", openSheetsModal);
  }
  if (copySheetsBtn) {
    copySheetsBtn.addEventListener("click", copyForGoogleSheets);
  }
  function printBanquetSheet() {
    document.body.classList.add("printing-banquet-sheet");
    const cleanup = function () {
      document.body.classList.remove("printing-banquet-sheet");
    };
    window.addEventListener("afterprint", cleanup, { once: true });
    window.print();
  }

  if (modalExportPdfBtn) {
    modalExportPdfBtn.addEventListener("click", function () {
      if (sheetsModal) sheetsModal.hidden = true;
      openBanquetSheetModal();
      setTimeout(printBanquetSheet, 180);
    });
  }
  if (modalExportExcelBtn) {
    modalExportExcelBtn.addEventListener("click", exportExcel);
  }
  if (modalExportCsvBtn) {
    modalExportCsvBtn.addEventListener("click", exportCsv);
  }
  if (sheetsSyncForm) {
    sheetsSyncForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      await syncToGoogleSheet(
        sheetsWebhookInput ? sheetsWebhookInput.value : getSavedSheetsWebhook(),
        sheetsUrlInput ? sheetsUrlInput.value : getSavedSheetUrl()
      );
    });
  } else if (syncSheetsBtn) {
    syncSheetsBtn.addEventListener("click", async function () {
      await syncToGoogleSheet(getSavedSheetsWebhook(), getSavedSheetUrl());
    });
  }

  resetDemoBtn.addEventListener("click", function () {
    if (!window.confirm("Reset guest list & seating back to the initial family list?")) return;
    groups = createInitialGroups();
    tableLabels = getDefaultTableLabels();
    saveLocalData();
    renderAll();
    showToast("Reset to initial family list.");
  });

  mpAddGuestRowBtn.addEventListener("click", function () {
    appendManualGuestRow("", "none", "", "");
  });

  mpGuestRows.addEventListener("click", function (event) {
    const rm = event.target.closest(".js-remove-mp-row");
    if (!rm) return;
    if (mpGuestRows.children.length <= 1) return;
    rm.closest(".mp-guest-row").remove();
  });

  addPartyForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const gName = mpGroupName.value.trim();
    const guestNodes = Array.from(mpGuestRows.querySelectorAll(".mp-guest-row"));
    const isEdit = Boolean(editingGroupId);
    const guestList = guestNodes
      .map(function (row) {
        const nm = row.querySelector(".mp-guest-name").value.trim();
        const dtCode = row.querySelector(".mp-guest-diet").value;
        const dtDetailEl = row.querySelector(".mp-guest-diet-detail");
        const dt = composeAdminDietary(dtCode, dtDetailEl ? dtDetailEl.value : "");
        const existingId = row.getAttribute("data-guest-id") || "";
        const existingTable = row.getAttribute("data-table-id") || "";
        const resolvedTable = existingId ? existingTable || null : mpTable.value || null;
        return nm ? { id: existingId || null, full_name: nm, dietary: dt, table_id: resolvedTable } : null;
      })
      .filter(Boolean);

    if (!gName || !guestList.length) return;

    const payload = {
      group_name: gName,
      primary_contact: mpContact.value.trim(),
      attending: mpStatus.value === "yes",
      notes: mpNotes.value.trim(),
      guests: guestList,
    };

    if (isEdit) {
      await updateExistingParty(editingGroupId, payload);
    } else {
      await createNewParty(payload);
    }
    editingGroupId = null;
    addPartyModal.hidden = true;
  });

  document.querySelectorAll(".js-close-modal").forEach(function (btn) {
    btn.addEventListener("click", function () {
      editingGroupId = null;
      addPartyModal.hidden = true;
      supabaseModal.hidden = true;
      if (sheetsModal) sheetsModal.hidden = true;
      if (banquetSheetModal) banquetSheetModal.hidden = true;
      if (dietaryModal) dietaryModal.hidden = true;
      if (swapPersonModal) swapPersonModal.hidden = true;
    });
  });

  [addPartyModal, supabaseModal, sheetsModal, banquetSheetModal, dietaryModal, swapPersonModal]
    .filter(Boolean)
    .forEach(function (modal) {
      modal.addEventListener("click", function (event) {
        if (event.target === modal) {
          editingGroupId = null;
          modal.hidden = true;
        }
      });
    });

  if (kpiDietaryCard) {
    kpiDietaryCard.addEventListener("click", function () {
      openDietaryModal();
    });
  }

  if (dietaryOpenBanquetBtn) {
    dietaryOpenBanquetBtn.addEventListener("click", function () {
      if (dietaryModal) dietaryModal.hidden = true;
      openBanquetSheetModal();
    });
  }

  if (dietaryModalFilters) {
    dietaryModalFilters.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-diet-filter]");
      if (!btn) return;
      activeDietaryFilter = btn.getAttribute("data-diet-filter") || "all";
      renderDietaryModal();
    });
  }

  if (dietaryModalBody) {
    dietaryModalBody.addEventListener("click", function (event) {
      const jumpBtn = event.target.closest(".js-diet-jump-table");
      if (jumpBtn) {
        const tid = jumpBtn.getAttribute("data-table-id");
        if (tid) {
          if (dietaryModal) dietaryModal.hidden = true;
          if (typeof switchView === "function") switchView("seating");
          selectedTableId = tid;
          renderFloorplanTables();
          renderTableInspector();
        }
        return;
      }
      const editBtn = event.target.closest(".js-diet-edit-group");
      if (editBtn) {
        const gid = editBtn.getAttribute("data-group-id");
        if (gid) {
          if (dietaryModal) dietaryModal.hidden = true;
          openEditPartyModal(gid);
        }
      }
    });
  }

  // Find My Seat Live/Hidden Toggle
  if (seatFinderToggleBtn) {
    seatFinderToggleBtn.addEventListener("click", toggleSeatFinderLive);
  }

  // Andaz Banquet Dietary & Seating Sheet Modal + Print
  if (banquetSheetBtn) {
    banquetSheetBtn.addEventListener("click", openBanquetSheetModal);
  }

  if (printBanquetBtn) {
    printBanquetBtn.addEventListener("click", printBanquetSheet);
  }

  // Reception Check-in Filters, Search, Keyboard Shortcut & Toggles
  document.querySelectorAll(".js-checkin-filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      checkinFilter = btn.getAttribute("data-filter") || "all";
      document.querySelectorAll(".js-checkin-filter").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === checkinFilter);
      });
      renderCheckinView();
    });
  });

  if (checkinSearchInput) {
    checkinSearchInput.addEventListener("input", function () {
      checkinSearch = checkinSearchInput.value;
      renderCheckinView();
    });
  }

  if (checkinListEl) {
    checkinListEl.addEventListener("click", function (event) {
      const guestBtn = event.target.closest(".js-checkin-guest");
      if (guestBtn) {
        const gId = guestBtn.getAttribute("data-guest-id");
        const currentlyArrived = guestBtn.getAttribute("data-arrived") === "1";
        toggleGuestCheckin([gId], !currentlyArrived);
        return;
      }
      const partyBtn = event.target.closest(".js-checkin-party");
      if (partyBtn) {
        const ids = (partyBtn.getAttribute("data-guest-ids") || "").split(",").filter(Boolean);
        const allArrived = partyBtn.getAttribute("data-all-arrived") === "1";
        toggleGuestCheckin(ids, !allArrived);
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (
      event.key === "/" &&
      activeView === "checkin" &&
      !adminApp.hidden &&
      checkinSearchInput &&
      !/INPUT|TEXTAREA|SELECT/.test((document.activeElement && document.activeElement.tagName) || "")
    ) {
      event.preventDefault();
      checkinSearchInput.focus();
      checkinSearchInput.select();
    }
  });

  // Stay logged in across reloads of this browser tab
  try {
    authSession = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  } catch (e) {
    authSession = null;
  }
  if (IS_SUPABASE_LIVE && authSession && authSession.refresh_token) unlockAdmin();
})();
