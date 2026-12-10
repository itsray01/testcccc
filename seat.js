(function () {
  "use strict";

  const CFG = window.WEDDING_CONFIG || {};
  const SUPABASE_URL = (CFG.SUPABASE_URL || "").replace(/\/+$/, "");
  const SUPABASE_KEY = CFG.SUPABASE_ANON_KEY || "";
  const IS_SUPABASE_LIVE = Boolean(SUPABASE_URL && SUPABASE_KEY);

  const SETTING_SEAT_FINDER_KEY = "__setting_seat_finder_live";

  const GLASSHOUSE_TABLES = [
    { id: "VIP1", name: "VIP1", display: "Table VIP1", type: "vip", x: 60.4, y: 35.9 },
    { id: "VIP2", name: "VIP2", display: "Table VIP2", type: "vip", x: 39.6, y: 35.9 },
    { id: "3", name: "3", display: "Long Table 3", type: "long", x: 40.5, y: 56.0 },
    { id: "11", name: "11", display: "Long Table 11", type: "long", x: 59.5, y: 56.0 },
    { id: "4", name: "4", display: "Table 4", type: "round", x: 28.2, y: 29.6 },
    { id: "5", name: "5", display: "Table 5", type: "round", x: 28.2, y: 39.8 },
    { id: "6", name: "6", display: "Table 6", type: "round", x: 28.2, y: 51.0 },
    { id: "7", name: "7", display: "Table 7", type: "round", x: 28.2, y: 61.9 },
    { id: "8", name: "8", display: "Table 8", type: "round", x: 28.2, y: 72.7 },
    { id: "9", name: "9", display: "Table 9", type: "round", x: 16.9, y: 57.2 },
    { id: "10", name: "10", display: "Table 10", type: "round", x: 16.9, y: 46.2 },
    { id: "12", name: "12", display: "Table 12", type: "round", x: 71.2, y: 30.4 },
    { id: "13", name: "13", display: "Table 13", type: "round", x: 71.2, y: 40.7 },
    { id: "14", name: "14", display: "Table 14", type: "round", x: 71.2, y: 51.8 },
    { id: "15", name: "15", display: "Table 15", type: "round", x: 71.2, y: 62.6 },
    { id: "16", name: "16", display: "Table 16", type: "round", x: 71.2, y: 73.7 },
    { id: "17", name: "17", display: "Table 17", type: "round", x: 82.0, y: 57.2 },
    { id: "18", name: "18", display: "Table 18", type: "round", x: 82.0, y: 46.2 },
  ];

  const DIETARY_LABELS = {
    en: {
      none: "",
      vegetarian: "Vegetarian",
      halal: "Halal / No Pork",
      seafood: "Seafood Allergy",
      kids: "Kids Meal / Baby Chair",
      other: "Special Diet",
    },
    zh: {
      none: "",
      vegetarian: "素食",
      halal: "清真 / 不吃猪肉",
      seafood: "海鲜过敏",
      kids: "儿童餐 / 婴儿椅",
      other: "特别饮食",
    },
  };

  const I18N = {
    en: {
      back: "← Wedding Invite",
      eyebrow: "The Glasshouse · Level 3 · Andaz Singapore",
      title: "Find Your Seat",
      subtitle: "Enter your name below to see your table and location inside The Glasshouse.",
      loading: "Loading seating chart...",
      soonEyebrow: "12 June 2027",
      soonTitle: "Seating Chart Coming Soon",
      soonCopy:
        "We are still finalising the seating arrangement for The Glasshouse. Please check back closer to our wedding day!",
      backToInvite: "Return to Wedding Invite",
      searchLabel: "Search your name",
      searchPlaceholder: "Type your name (e.g. Emilin, Tan, 大舅)...",
      privacy: "For guest privacy, only your own party’s seating details are shown.",
      noMatch:
        "No matching guest found. Try a shorter part of your name, or ask our reception helpers at the door.",
      welcome: "Welcome",
      yourTable: "Your Table",
      pending: "Pending",
      pendingNote:
        "Your table hasn’t been assigned just yet — please check back closer to the wedding or ask our reception desk on arrival.",
      yourParty: "Your Party",
      floorplanEyebrow: "Level 3 · Andaz Singapore",
      floorplanTitle: "Your Location in The Glasshouse",
      legendHighlight: "Your Table",
      youAreHere: "Your Table",
      partyLabel: "Party",
    },
    zh: {
      back: "← 返回婚礼请柬",
      eyebrow: "新加坡安达仕酒店 · 3楼 The Glasshouse",
      title: "查询您的席位",
      subtitle: "请输入您的姓名，即可查看您与家人的桌号及宴会厅位置。",
      loading: "正在加载席位图...",
      soonEyebrow: "2027年6月12日",
      soonTitle: "席位安排即将公布",
      soonCopy: "我们正在整理宴会厅的最终席位安排，请在婚礼临近时再回来查看！",
      backToInvite: "返回婚礼请柬",
      searchLabel: "搜索您的姓名",
      searchPlaceholder: "请输入您的姓名（中英文皆可）...",
      privacy: "为保护宾客隐私，仅显示您同行亲友的席位信息。",
      noMatch: "未找到匹配的姓名。请尝试输入更简短的关键词，或在入场处向接待人员查询。",
      welcome: "欢迎莅临",
      yourTable: "您的桌号",
      pending: "待安排",
      pendingNote: "您的桌号尚未最终分配，请在婚礼临近时再查询，或在入场处向接待人员确认。",
      yourParty: "同行亲友",
      floorplanEyebrow: "新加坡安达仕酒店 · 3楼",
      floorplanTitle: "您在 The Glasshouse 的位置",
      legendHighlight: "您的餐桌",
      youAreHere: "您的餐桌",
      partyLabel: "分组",
    },
  };

  let currentLang = "en";
  let groups = [];
  let selectedGuest = null;
  let selectedGroup = null;

  const loadingEl = document.getElementById("seat-loading");
  const comingSoonEl = document.getElementById("seat-coming-soon");
  const lookupEl = document.getElementById("seat-lookup");
  const searchInput = document.getElementById("seat-search-input");
  const clearBtn = document.getElementById("seat-clear-btn");
  const suggestionsEl = document.getElementById("seat-suggestions");
  const noMatchEl = document.getElementById("seat-no-match");
  const resultEl = document.getElementById("seat-result");
  const resWelcome = document.getElementById("res-welcome");
  const resGuestName = document.getElementById("res-guest-name");
  const resTableBadge = document.getElementById("res-table-badge");
  const resTableValue = document.getElementById("res-table-value");
  const resPendingNote = document.getElementById("res-pending-note");
  const resPartyName = document.getElementById("res-party-name");
  const resPartyList = document.getElementById("res-party-list");
  const tablesLayer = document.getElementById("seat-tables-layer");

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || "";
  }

  function getTableDisplay(tableId) {
    if (!tableId) return t("pending");
    const tb = GLASSHOUSE_TABLES.find(function (item) {
      return item.id === tableId;
    });
    if (!tb) return "Table " + tableId;
    if (currentLang === "zh") {
      if (tb.type === "long") return "长桌 " + tb.name;
      return tb.name + " 号桌";
    }
    return tb.display;
  }

  function applyLanguage(lang) {
    currentLang = lang === "zh" ? "zh" : "en";
    document.documentElement.lang = currentLang === "zh" ? "zh-Hans" : "en";
    document.querySelectorAll(".js-lang-btn").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === currentLang));
    });
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (key && I18N[currentLang][key]) {
        el.textContent = I18N[currentLang][key];
      }
    });
    if (searchInput) {
      searchInput.placeholder = t("searchPlaceholder");
    }
    if (selectedGuest && selectedGroup) {
      renderSelectedResult(selectedGuest, selectedGroup);
    } else if (searchInput && searchInput.value.trim()) {
      renderSuggestions(searchInput.value);
    }
  }

  async function supabaseGet(path) {
    const headers = { apikey: SUPABASE_KEY };
    if (!SUPABASE_KEY.startsWith("sb_publishable_")) {
      headers.Authorization = "Bearer " + SUPABASE_KEY;
    }
    const res = await fetch(SUPABASE_URL + "/rest/v1/" + path, { headers: headers });
    if (!res.ok) throw new Error("Supabase HTTP " + res.status);
    return res.json();
  }

  async function loadSeatingData() {
    if (!IS_SUPABASE_LIVE) {
      loadingEl.hidden = true;
      comingSoonEl.hidden = false;
      return;
    }

    try {
      const results = await Promise.all([
        supabaseGet("table_labels?select=table_id,label&table_id=eq." + encodeURIComponent(SETTING_SEAT_FINDER_KEY)),
        supabaseGet("rsvp_groups?select=id,group_name,attending&attending=eq.true"),
        supabaseGet("rsvp_guests?select=id,group_id,full_name,dietary,table_id"),
      ]);

      const settingRows = results[0] || [];
      const isLive =
        !settingRows.length || String(settingRows[0].label || "true").toLowerCase() !== "false";

      loadingEl.hidden = true;
      if (!isLive) {
        comingSoonEl.hidden = false;
        lookupEl.hidden = true;
        return;
      }

      const grpRows = results[1] || [];
      const guestRows = results[2] || [];
      const byGroup = {};
      guestRows.forEach(function (g) {
        if (!byGroup[g.group_id]) byGroup[g.group_id] = [];
        byGroup[g.group_id].push(g);
      });

      groups = grpRows.map(function (grp) {
        return {
          id: grp.id,
          group_name: grp.group_name || "",
          guests: byGroup[grp.id] || [],
        };
      });

      comingSoonEl.hidden = true;
      lookupEl.hidden = false;
      renderFloorplan([]);
    } catch (err) {
      console.error("Find My Seat load failed:", err);
      loadingEl.hidden = false;
      loadingEl.innerHTML =
        "<p>Unable to load seating chart right now. Please refresh or ask our reception helpers.</p>";
    }
  }

  function hasCjk(str) {
    return /[\u3400-\u9fff]/.test(str);
  }

  function findMatches(rawQuery) {
    const q = (rawQuery || "").trim().toLowerCase();
    if (!q) return [];
    if (!hasCjk(q) && q.length < 2) return [];

    const matches = [];
    groups.forEach(function (grp) {
      const grpLower = (grp.group_name || "").toLowerCase();
      grp.guests.forEach(function (g) {
        const nameLower = (g.full_name || "").toLowerCase();
        if (nameLower.includes(q) || grpLower.includes(q)) {
          const score = nameLower.startsWith(q) ? 0 : nameLower.includes(q) ? 1 : 2;
          matches.push({ guest: g, group: grp, score: score });
        }
      });
    });

    matches.sort(function (a, b) {
      if (a.score !== b.score) return a.score - b.score;
      return (a.guest.full_name || "").localeCompare(b.guest.full_name || "");
    });

    // Privacy: cap suggestions to 6 results so guests cannot browse the full list
    return matches.slice(0, 6);
  }

  function renderSuggestions(rawQuery) {
    const q = (rawQuery || "").trim();
    clearBtn.hidden = !q;

    if (!q || (!hasCjk(q) && q.length < 2)) {
      suggestionsEl.hidden = true;
      suggestionsEl.innerHTML = "";
      noMatchEl.hidden = true;
      return;
    }

    const matches = findMatches(q);
    if (!matches.length) {
      suggestionsEl.hidden = true;
      suggestionsEl.innerHTML = "";
      noMatchEl.hidden = false;
      return;
    }

    noMatchEl.hidden = true;
    suggestionsEl.hidden = false;
    suggestionsEl.innerHTML = matches
      .map(function (m) {
        const tableChip = m.guest.table_id
          ? '<span class="seat-suggestion-chip">' + escapeHtml(getTableDisplay(m.guest.table_id)) + "</span>"
          : '<span class="seat-suggestion-chip seat-suggestion-chip--pending">' +
            escapeHtml(t("pending")) +
            "</span>";
        const sub =
          m.group.group_name && m.group.group_name.trim() !== (m.guest.full_name || "").trim()
            ? '<span class="seat-suggestion-sub">' + escapeHtml(m.group.group_name) + "</span>"
            : "";

        return (
          '<button type="button" class="seat-suggestion-btn" role="option" data-guest-id="' +
          escapeHtml(m.guest.id) +
          '" data-group-id="' +
          escapeHtml(m.group.id) +
          '">' +
          "<span>" +
          '<span class="seat-suggestion-name">' +
          escapeHtml(m.guest.full_name) +
          "</span>" +
          sub +
          "</span>" +
          tableChip +
          "</button>"
        );
      })
      .join("");
  }

  function renderFloorplan(highlightTableIds) {
    const mineSet = new Set((highlightTableIds || []).filter(Boolean));
    tablesLayer.innerHTML = GLASSHOUSE_TABLES.map(function (tb) {
      const isMine = mineSet.has(tb.id);
      const cls =
        "seat-fp-table seat-fp-table--" +
        tb.type +
        (isMine ? " is-mine" : "");
      const pin = isMine
        ? '<span class="seat-fp-table__pin">' + escapeHtml(t("youAreHere")) + "</span>"
        : "";
      return (
        '<div class="' +
        cls +
        '" style="left:' +
        tb.x +
        "%;top:" +
        tb.y +
        '%">' +
        pin +
        "<span>" +
        escapeHtml(tb.name) +
        "</span>" +
        "</div>"
      );
    }).join("");
  }

  function renderSelectedResult(guest, group) {
    selectedGuest = guest;
    selectedGroup = group;

    resWelcome.textContent = t("welcome");
    resGuestName.textContent = guest.full_name || group.group_name;

    const myTableId = guest.table_id || null;
    resTableValue.textContent = getTableDisplay(myTableId);
    resTableBadge.classList.toggle("is-pending", !myTableId);
    resPendingNote.hidden = Boolean(myTableId);

    resPartyName.textContent =
      group.group_name && group.group_name.trim() !== (guest.full_name || "").trim()
        ? group.group_name
        : "";

    const dietMap = DIETARY_LABELS[currentLang] || DIETARY_LABELS.en;
    const highlightedTables = [];
    if (myTableId) highlightedTables.push(myTableId);

    resPartyList.innerHTML = (group.guests || [])
      .map(function (member) {
        if (member.table_id && !highlightedTables.includes(member.table_id)) {
          highlightedTables.push(member.table_id);
        }
        const isMe = member.id === guest.id;
        const dietText = member.dietary && member.dietary !== "none" ? dietMap[member.dietary] || member.dietary : "";
        const tableTag = member.table_id
          ? '<span class="seat-tag">' + escapeHtml(getTableDisplay(member.table_id)) + "</span>"
          : '<span class="seat-tag seat-tag--pending">' + escapeHtml(t("pending")) + "</span>";
        const dietTag = dietText
          ? '<span class="seat-tag seat-tag--diet">' + escapeHtml(dietText) + "</span>"
          : "";

        return (
          '<li class="seat-party-member' +
          (isMe ? " is-selected" : "") +
          '">' +
          '<span class="seat-party-member__name">' +
          escapeHtml(member.full_name) +
          "</span>" +
          '<span class="seat-party-member__tags">' +
          dietTag +
          tableTag +
          "</span>" +
          "</li>"
        );
      })
      .join("");

    renderFloorplan(highlightedTables);
    resultEl.hidden = false;
  }

  // Events
  document.querySelectorAll(".js-lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLanguage(btn.getAttribute("data-lang"));
    });
  });

  searchInput.addEventListener("input", function () {
    renderSuggestions(searchInput.value);
  });

  clearBtn.addEventListener("click", function () {
    searchInput.value = "";
    selectedGuest = null;
    selectedGroup = null;
    clearBtn.hidden = true;
    suggestionsEl.hidden = true;
    noMatchEl.hidden = true;
    resultEl.hidden = true;
    searchInput.focus();
  });

  suggestionsEl.addEventListener("click", function (event) {
    const btn = event.target.closest(".seat-suggestion-btn");
    if (!btn) return;
    const gId = btn.getAttribute("data-guest-id");
    const grpId = btn.getAttribute("data-group-id");
    const grp = groups.find(function (item) {
      return item.id === grpId;
    });
    if (!grp) return;
    const guest = grp.guests.find(function (item) {
      return item.id === gId;
    });
    if (!guest) return;

    searchInput.value = guest.full_name || "";
    clearBtn.hidden = false;
    suggestionsEl.hidden = true;
    noMatchEl.hidden = true;
    renderSelectedResult(guest, grp);
    resultEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  // Init
  applyLanguage("en");
  loadSeatingData();
})();
