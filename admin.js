/* ==========================================================================
   Seah Yi & Charlene — Couple Guest Tracker & Glasshouse Seating Chart
   Supabase Free Tier + Instant Interactive Demo & Local RSVP Sync
   ========================================================================== */

(function () {
  "use strict";

  const CONFIG = window.WEDDING_CONFIG || {};
  const SUPABASE_URL = (CONFIG.SUPABASE_URL || "").replace(/\/+$/, "");
  const SUPABASE_ANON_KEY = CONFIG.SUPABASE_ANON_KEY || "";
  const ADMIN_PASSCODE = String(CONFIG.ADMIN_PASSCODE || "Seahlene");
  const IS_SUPABASE_LIVE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

  const LOCAL_GROUPS_KEY = "seahyi_charlene_groups_v4";
  const LOCAL_LABELS_KEY = "seahyi_charlene_table_labels_v2";
  const SESSION_UNLOCK_KEY = "seahyi_charlene_admin_unlocked_v2";
  const SHEETS_WEBHOOK_KEY = "seahyi_charlene_sheets_webhook_v1";
  const SHEETS_URL_KEY = "seahyi_charlene_sheets_url_v1";

  // Exact Andaz Singapore — The Glasshouse (Level 3) Floorplan Tables (220 pax total)
  const GLASSHOUSE_TABLES = [
    { id: "VIP1", name: "VIP1", display: "Table VIP1", type: "vip", capacity: 10, x: 60.4, y: 35.9 },
    { id: "VIP2", name: "VIP2", display: "Table VIP2", type: "vip", capacity: 10, x: 39.6, y: 35.9 },
    { id: "3", name: "3", display: "Long Table 3", type: "long", capacity: 30, x: 40.5, y: 56.0 },
    { id: "11", name: "11", display: "Long Table 11", type: "long", capacity: 30, x: 59.5, y: 56.0 },
    { id: "4", name: "4", display: "Table 4", type: "round", capacity: 10, x: 28.2, y: 29.6 },
    { id: "5", name: "5", display: "Table 5", type: "round", capacity: 10, x: 28.2, y: 39.8 },
    { id: "6", name: "6", display: "Table 6", type: "round", capacity: 10, x: 28.2, y: 51.0 },
    { id: "7", name: "7", display: "Table 7", type: "round", capacity: 10, x: 28.2, y: 61.9 },
    { id: "8", name: "8", display: "Table 8", type: "round", capacity: 10, x: 28.2, y: 72.7 },
    { id: "9", name: "9", display: "Table 9", type: "round", capacity: 10, x: 16.9, y: 57.2 },
    { id: "10", name: "10", display: "Table 10", type: "round", capacity: 10, x: 16.9, y: 46.2 },
    { id: "12", name: "12", display: "Table 12", type: "round", capacity: 10, x: 71.2, y: 30.4 },
    { id: "13", name: "13", display: "Table 13", type: "round", capacity: 10, x: 71.2, y: 40.7 },
    { id: "14", name: "14", display: "Table 14", type: "round", capacity: 10, x: 71.2, y: 51.8 },
    { id: "15", name: "15", display: "Table 15", type: "round", capacity: 10, x: 71.2, y: 62.6 },
    { id: "16", name: "16", display: "Table 16", type: "round", capacity: 10, x: 71.2, y: 73.7 },
    { id: "17", name: "17", display: "Table 17", type: "round", capacity: 10, x: 82.0, y: 57.2 },
    { id: "18", name: "18", display: "Table 18", type: "round", capacity: 10, x: 82.0, y: 46.2 },
  ];

  const DIETARY_LABELS = {
    none: "Standard",
    vegetarian: "Vegetarian",
    halal: "Halal / No Pork",
    seafood: "Seafood Allergy",
    kids: "Kids Meal / Baby Chair",
    other: "Special Diet",
  };

  function getDefaultTableLabels() {
    return {
      VIP1: "Groom's Family (Seah)",
      VIP2: "Bride's Family (VIP)",
    };
  }

  function createInitialGroups() {
    return [
      {
        id: "grp-bride-ng",
        group_name: "Bride's Family (Emilin Ng & Relatives)",
        primary_contact: "",
        attending: true,
        notes: "Emilin Ng is Bride's Mother (VIP)",
        created_at: "2026-12-09T06:00:00Z",
        guests: [
          { id: "g-emilin-ng", full_name: "Emilin Ng (Bride's Mother)", is_primary: true, dietary: "none", table_id: null },
          { id: "g-xian", full_name: "Xian", is_primary: false, dietary: "none", table_id: null },
          { id: "g-april-ng", full_name: "April Ng", is_primary: false, dietary: "none", table_id: null },
          { id: "g-dean-ng", full_name: "Dean Ng", is_primary: false, dietary: "none", table_id: null },
          { id: "g-teresa-ng", full_name: "Teresa Ng", is_primary: false, dietary: "none", table_id: null },
          { id: "g-benjamin", full_name: "Benjamin Bryant", is_primary: false, dietary: "none", table_id: null },
          { id: "g-athena", full_name: "Athena", is_primary: false, dietary: "none", table_id: null },
          { id: "g-joey", full_name: "Joey", is_primary: false, dietary: "none", table_id: null },
        ],
      },
      {
        id: "grp-tan-family",
        group_name: "Tan Family",
        primary_contact: "",
        attending: true,
        notes: "Bride's side family",
        created_at: "2026-12-09T06:05:00Z",
        guests: [
          { id: "g-mummy", full_name: "Mummy", is_primary: true, dietary: "none", table_id: null },
          { id: "g-uncle-zatt", full_name: "Uncle Zatt", is_primary: false, dietary: "none", table_id: null },
          { id: "g-ray-tan", full_name: "Ray Tan", is_primary: false, dietary: "none", table_id: null },
          { id: "g-ryan-tan", full_name: "Ryan Tan", is_primary: false, dietary: "none", table_id: null },
          { id: "g-renee-tan", full_name: "Renee Tan", is_primary: false, dietary: "none", table_id: null },
        ],
      },
      {
        id: "grp-bff-wenhui",
        group_name: "Toh Wen Hui & +1 (Bride's BFF)",
        primary_contact: "",
        attending: true,
        notes: "Bride's BFFs — seat together with Yi Zhen & Qian Ping",
        created_at: "2026-12-09T06:10:00Z",
        guests: [
          { id: "g-wen-hui", full_name: "Toh Wen Hui", is_primary: true, dietary: "none", table_id: null },
          { id: "g-wen-hui-p1", full_name: "Toh Wen Hui's +1", is_primary: false, dietary: "none", table_id: null },
        ],
      },
      {
        id: "grp-bff-yizhen",
        group_name: "Tan Yi Zhen & Family (Bride's BFF)",
        primary_contact: "",
        attending: true,
        notes: "Bride's BFFs — seat together with Wen Hui & Qian Ping",
        created_at: "2026-12-09T06:12:00Z",
        guests: [
          { id: "g-yi-zhen", full_name: "Tan Yi Zhen", is_primary: true, dietary: "none", table_id: null },
          { id: "g-yi-zhen-hub", full_name: "Tan Yi Zhen's Husband", is_primary: false, dietary: "none", table_id: null },
          { id: "g-yi-zhen-son", full_name: "Tan Yi Zhen's Son", is_primary: false, dietary: "kids", table_id: null },
        ],
      },
      {
        id: "grp-bff-qianping",
        group_name: "Tan Qian Ping & Bryan Quak Family (Bride's BFF)",
        primary_contact: "",
        attending: true,
        notes: "Bride's BFFs — seat together with Wen Hui & Yi Zhen",
        created_at: "2026-12-09T06:14:00Z",
        guests: [
          { id: "g-qian-ping", full_name: "Tan Qian Ping", is_primary: true, dietary: "none", table_id: null },
          { id: "g-bryan-quak", full_name: "Bryan Quak", is_primary: false, dietary: "none", table_id: null },
          { id: "g-qian-ping-son", full_name: "Tan Qian Ping & Bryan's Son", is_primary: false, dietary: "kids", table_id: null },
        ],
      },
    ];
  }

  // State
  let groups = [];
  let tableLabels = {};
  let selectedTableId = "VIP2";
  let activeView = "seating"; // "seating" | "tracker"
  let partyFilter = "unseated"; // "unseated" | "all" | "seated"
  let partySearch = "";
  let trackerFilter = "all"; // "all" | "attending" | "declined" | "unseated" | "dietary"
  let trackerMode = "grouped"; // "grouped" | "flat"
  let trackerSearch = "";
  let dragPayload = null; // { kind: "group" | "guest", groupId, guestId }
  let toastTimer = null;
  let autoRefreshTimer = null;
  let editingGroupId = null;

  // DOM References
  const adminGate = document.getElementById("admin-gate");
  const adminApp = document.getElementById("admin-app");
  const gateForm = document.getElementById("gate-form");
  const gatePasscodeInput = document.getElementById("gate-passcode");
  const gateError = document.getElementById("gate-error");
  const lockAdminBtn = document.getElementById("lock-admin-btn");
  const rsvpTabCountEl = document.getElementById("rsvp-tab-count");

  const dbStatusBtn = document.getElementById("db-status-btn");
  const dbStatusLabel = document.getElementById("db-status-label");
  const refreshDataBtn = document.getElementById("refresh-data-btn");
  const googleSheetBtn = document.getElementById("google-sheet-btn");
  const resetDemoBtn = document.getElementById("reset-demo-btn");
  const exportCsvBtn = document.getElementById("export-csv-btn");
  const addPartyBtn = document.getElementById("add-party-btn");

  const viewSeating = document.getElementById("view-seating");
  const viewTracker = document.getElementById("view-tracker");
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
  const copySheetsBtn = document.getElementById("copy-sheets-btn");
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

  function showToast(msg) {
    if (!adminToast) return;
    adminToast.textContent = msg;
    adminToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      adminToast.hidden = true;
    }, 2800);
  }

  function makeId(prefix) {
    return (prefix || "id") + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  // --------------------------------------------------------------------------
  // Supabase PostgREST Helpers (zero SDK dependencies)
  // --------------------------------------------------------------------------
  async function supabaseFetch(path, options) {
    const opts = options || {};
    const baseHeaders = {
      apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
    };
    if (SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.startsWith("sb_publishable_")) {
      baseHeaders.Authorization = "Bearer " + SUPABASE_ANON_KEY;
    }
    const headers = Object.assign(baseHeaders, opts.headers || {});
    const res = await fetch(SUPABASE_URL + "/rest/v1/" + path, {
      method: opts.method || "GET",
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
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
      (dbLabels || []).forEach(function (row) {
        if (row && row.table_id) tableLabels[row.table_id] = row.label || "";
      });
    } catch (err) {
      showToast("Supabase sync failed — showing local data.");
      loadLocalData();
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
            "). Try a Long Table or split the party."
        );
        return;
      }
    }

    groups.forEach(function (grp) {
      (grp.guests || []).forEach(function (g) {
        if (uniqueIds.indexOf(g.id) !== -1) {
          g.table_id = tableId || null;
        }
      });
    });

    if (tableId) selectedTableId = tableId;
    renderAll();
    await persistGuestTableUpdate(uniqueIds, tableId);

    if (meta) {
      showToast(
        "Seated " +
          uniqueIds.length +
          " guest" +
          (uniqueIds.length === 1 ? "" : "s") +
          " at " +
          meta.display
      );
    } else {
      showToast("Removed from table.");
    }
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
  }

  // --------------------------------------------------------------------------
  // Rendering: KPI Strip, Floorplan, Party Sidebar, Table Inspector, Tracker
  // --------------------------------------------------------------------------
  function renderKPIs() {
    let attendingCount = 0;
    let seatedCount = 0;
    let declinedCount = 0;
    let attendingGroups = 0;
    const dietCounts = {};

    groups.forEach(function (grp) {
      const gList = grp.guests || [];
      if (grp.attending) {
        attendingGroups += 1;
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

    document.getElementById("kpi-attending").textContent = String(attendingCount);
    document.getElementById("kpi-capacity-sub").textContent = "of 220 Glasshouse seats";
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
  }

  function renderFloorplanTables() {
    if (!floorplanTablesLayer) return;

    floorplanTablesLayer.innerHTML = GLASSHOUSE_TABLES.map(function (tb) {
      const seated = getSeatedGuestsForTable(tb.id).length;
      const isFull = seated >= tb.capacity;
      const isPartial = seated > 0 && !isFull;
      const isSel = tb.id === selectedTableId;
      const label = tableLabels[tb.id] || "";
      const shapeClass =
        tb.type === "long"
          ? "fp-table--long"
          : tb.type === "vip"
            ? "fp-table--vip"
            : "fp-table--round";

      return (
        '<button type="button" class="fp-table ' +
        shapeClass +
        (isFull ? " is-full" : isPartial ? " is-partial" : "") +
        (isSel ? " is-selected" : "") +
        '" data-table-id="' +
        tb.id +
        '" style="left:' +
        tb.x +
        "%;top:" +
        tb.y +
        '%;" title="' +
        escapeHtml(tb.display + (label ? " — " + label : "") + " (" + seated + "/" + tb.capacity + ")") +
        '" aria-label="' +
        escapeHtml(tb.display + ", " + seated + " of " + tb.capacity + " seats filled") +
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
              '<div class="guest-mini-row" draggable="true" data-drag-kind="guest" data-group-id="' +
              escapeHtml(grp.id) +
              '" data-guest-id="' +
              escapeHtml(g.id) +
              '">' +
              '<div class="guest-mini-row__left">' +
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
          '<article class="party-card" draggable="true" data-drag-kind="group" data-group-id="' +
          escapeHtml(grp.id) +
          '">' +
          '<div class="party-card__head">' +
          '<span class="party-card__name">' +
          escapeHtml(grp.group_name) +
          "</span>" +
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
          '<div class="party-card__actions">' +
          (allAlreadyAtSelected
            ? '<button type="button" class="seat-party-btn seat-party-btn--secondary js-unseat-party" data-group-id="' +
              escapeHtml(grp.id) +
              '">Unseat Party</button>'
            : '<button type="button" class="seat-party-btn js-seat-party" data-group-id="' +
              escapeHtml(grp.id) +
              '">Seat Whole Party &rarr; ' +
              escapeHtml(selMeta ? selMeta.display : selectedTableId) +
              "</button>") +
          "</div>" +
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
          "<span>" +
          escapeHtml(grp.group_name) +
          "</span>" +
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
                const diet =
                  g.dietary && g.dietary !== "none"
                    ? '<span class="tag tag--diet">' +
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
                  '<div class="guest-mini-row">' +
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

  function renderAll() {
    renderKPIs();
    renderFloorplanTables();
    renderPartySidebar();
    renderTableInspector();
    renderGuestTracker();
  }

  // --------------------------------------------------------------------------
  // Export CSV for Andaz Singapore Banquet Coordinator
  // --------------------------------------------------------------------------
  function exportCsv() {
    const rows = [
      ["Table", "Table Label", "Party Group", "Guest Name", "Attendance", "Dietary", "Contact", "Notes"],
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
      rows.push([
        tMeta ? tMeta.display : item.group.attending ? "Unseated" : "Declined",
        tId ? tableLabels[tId] || "" : "",
        item.group.group_name || "",
        item.guest.full_name || "",
        item.group.attending ? "Attending" : "Declined",
        DIETARY_LABELS[item.guest.dietary] || item.guest.dietary || "Standard",
        item.group.primary_contact || "",
        item.group.notes || "",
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
    showToast("Exported seating plan CSV for Andaz Singapore.");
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
      if (json && json.sheetUrl && !cleanSheet) {
        try {
          localStorage.setItem(SHEETS_URL_KEY, json.sheetUrl);
        } catch (e) {
          // ignore
        }
        if (sheetsUrlInput) sheetsUrlInput.value = json.sheetUrl;
        updateOpenSheetLink(json.sheetUrl);
      }
      showToast("Synced " + payload.rsvpRows.length + " guests & 18 tables to Google Sheet!");
    } catch (err) {
      showToast("Could not reach Apps Script URL. Check deployment is set to 'Anyone'.");
    } finally {
      if (syncSheetsBtn) {
        syncSheetsBtn.disabled = false;
        syncSheetsBtn.textContent = "Sync Now to Google Sheet";
      }
    }
  }

  // --------------------------------------------------------------------------
  // Add / Edit Party Modal Helpers
  // --------------------------------------------------------------------------
  function appendManualGuestRow(nameVal, dietaryVal, guestId, tableId) {
    const row = document.createElement("div");
    row.className = "mp-guest-row";
    if (guestId) row.setAttribute("data-guest-id", guestId);
    if (tableId) row.setAttribute("data-table-id", tableId);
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
      '<option value="other">Other</option>' +
      "</select>" +
      '<button type="button" class="unseat-btn js-remove-mp-row" aria-label="Remove guest">&times;</button>';
    const dietSelect = row.querySelector(".mp-guest-diet");
    if (dietSelect && dietaryVal) {
      dietSelect.value = dietaryVal;
    }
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
    try {
      sessionStorage.setItem(SESSION_UNLOCK_KEY, "1");
    } catch (e) {
      // ignore
    }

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

    if (autoRefreshTimer) clearInterval(autoRefreshTimer);
    if (IS_SUPABASE_LIVE) {
      autoRefreshTimer = setInterval(function () {
        const modalOpen =
          !addPartyModal.hidden ||
          !supabaseModal.hidden ||
          (sheetsModal && !sheetsModal.hidden);
        if (!document.hidden && !adminApp.hidden && !dragPayload && !modalOpen) {
          loadAllData();
        }
      }, 30000);
    }
  }

  function lockAdmin() {
    if (autoRefreshTimer) {
      clearInterval(autoRefreshTimer);
      autoRefreshTimer = null;
    }
    try {
      sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch (e) {
      // ignore
    }
    adminApp.hidden = true;
    adminGate.hidden = false;
    gateError.hidden = true;
    gatePasscodeInput.value = "";
    gatePasscodeInput.focus();
  }

  gateForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (gatePasscodeInput.value.trim() === ADMIN_PASSCODE) {
      gateError.hidden = true;
      unlockAdmin();
    } else {
      gateError.hidden = false;
      gatePasscodeInput.focus();
    }
  });

  if (lockAdminBtn) {
    lockAdminBtn.addEventListener("click", lockAdmin);
  }

  // Top Workspace Tabs
  document.querySelectorAll(".js-admin-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeView = btn.getAttribute("data-view") === "tracker" ? "tracker" : "seating";
      document.querySelectorAll(".js-admin-tab").forEach(function (b) {
        b.setAttribute("aria-selected", String(b.getAttribute("data-view") === activeView));
      });
      viewSeating.hidden = activeView !== "seating";
      viewTracker.hidden = activeView !== "tracker";
    });
  });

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

  // Prevent parent draggable="true" cards/rows from hijacking clicks on buttons
  function suppressDragForButton(event) {
    const btn = event.target.closest("button, select, input, a");
    if (!btn) return;
    const draggables = [];
    let el = btn.parentElement;
    while (el && el !== partyListEl) {
      if (el.getAttribute("draggable") === "true") {
        el.setAttribute("draggable", "false");
        draggables.push(el);
      }
      el = el.parentElement;
    }
    if (!draggables.length) return;
    const restore = function () {
      draggables.forEach(function (node) {
        node.setAttribute("draggable", "true");
      });
      window.removeEventListener("pointerup", restore);
      window.removeEventListener("mouseup", restore);
      window.removeEventListener("pointercancel", restore);
    };
    window.addEventListener("pointerup", restore, { once: true });
    window.addEventListener("mouseup", restore, { once: true });
    window.addEventListener("pointercancel", restore, { once: true });
  }

  partyListEl.addEventListener("pointerdown", suppressDragForButton);
  partyListEl.addEventListener("mousedown", suppressDragForButton);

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
      groupEl.classList.add("is-dragging");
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
  if (modalExportCsvBtn) {
    modalExportCsvBtn.addEventListener("click", exportCsv);
  }
  if (sheetsSyncForm) {
    sheetsSyncForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      await syncToGoogleSheet(
        sheetsWebhookInput ? sheetsWebhookInput.value : "",
        sheetsUrlInput ? sheetsUrlInput.value : ""
      );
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
        const dt = row.querySelector(".mp-guest-diet").value;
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
    });
  });

  [addPartyModal, supabaseModal, sheetsModal].filter(Boolean).forEach(function (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        editingGroupId = null;
        modal.hidden = true;
      }
    });
  });

  // Auto-unlock only if already authenticated in this browser tab session
  let autoUnlock = false;
  try {
    if (sessionStorage.getItem(SESSION_UNLOCK_KEY) === "1") {
      autoUnlock = true;
    }
  } catch (e) {
    // ignore
  }
  if (autoUnlock) unlockAdmin();
})();
