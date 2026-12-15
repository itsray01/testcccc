(function () {
  "use strict";

  const CFG = window.WEDDING_CONFIG || {};
  const SUPABASE_URL = (CFG.SUPABASE_URL || "").replace(/\/+$/, "");
  const SUPABASE_KEY = CFG.SUPABASE_ANON_KEY || "";
  const IS_SUPABASE_LIVE = Boolean(SUPABASE_URL && SUPABASE_KEY);

  const SETTING_SEAT_FINDER_KEY = "__setting_seat_finder_live";

  const GLASSHOUSE_TABLES = [
    { id: "VIP1", name: "VIP1", display: "Table VIP1", type: "vip", x: 63.2, y: 35.4 },
    { id: "VIP2", name: "VIP2", display: "Table VIP2", type: "vip", x: 41.3, y: 35.5 },
    { id: "12", name: "12", display: "Long Table 12", type: "long", x: 41.5, y: 66.1 },
    { id: "13", name: "13", display: "Long Table 13", type: "long", x: 61.7, y: 66.1 },
    { id: "3", name: "3", display: "Table 3", type: "round", x: 12.5, y: 61.2 },
    { id: "4", name: "4", display: "Table 4", type: "round", x: 12.5, y: 47.3 },
    { id: "5", name: "5", display: "Table 5", type: "round", x: 13.1, y: 24.4 },
    { id: "6", name: "6", display: "Table 6", type: "round", x: 24.1, y: 16.2 },
    { id: "7", name: "7", display: "Table 7", type: "round", x: 26.8, y: 32.0 },
    { id: "8", name: "8", display: "Table 8", type: "round", x: 27.3, y: 45.1 },
    { id: "9", name: "9", display: "Table 9", type: "round", x: 27.3, y: 57.8 },
    { id: "10", name: "10", display: "Table 10", type: "round", x: 27.3, y: 70.8 },
    { id: "11", name: "11", display: "Table 11", type: "round", x: 27.8, y: 83.4 },
    { id: "14", name: "14", display: "Table 14", type: "round", x: 76.6, y: 83.4 },
    { id: "15", name: "15", display: "Table 15", type: "round", x: 76.5, y: 70.8 },
    { id: "16", name: "16", display: "Table 16", type: "round", x: 76.5, y: 57.8 },
    { id: "17", name: "17", display: "Table 17", type: "round", x: 76.6, y: 45.3 },
    { id: "18", name: "18", display: "Table 18", type: "round", x: 77.1, y: 32.1 },
    { id: "19", name: "19", display: "Table 19", type: "round", x: 80.4, y: 15.8 },
    { id: "20", name: "20", display: "Table 20", type: "round", x: 89.6, y: 24.4 },
    { id: "21", name: "21", display: "Table 21", type: "round", x: 89.6, y: 47.1 },
    { id: "22", name: "22", display: "Table 22", type: "round", x: 89.6, y: 61.2 },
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
      eyebrow: "The Glasshouse · Level 3 · Andaz by Hyatt",
      title: "Find Your Seat",
      subtitle: "Enter your RSVP email, phone number, or full name to see your table inside The Glasshouse.",
      loading: "Loading seating chart...",
      soonEyebrow: "12 June 2027",
      soonTitle: "Seating Chart Coming Soon",
      soonCopy:
        "We are still finalising the seating arrangement for The Glasshouse. Please check back closer to our wedding day!",
      backToInvite: "Return to Wedding Invite",
      searchLabel: "Enter your RSVP email, phone, or full name",
      searchPlaceholder: "RSVP email, phone, or full name...",
      findBtn: "Find Seat",
      privacy:
        "For guest privacy, enter your exact RSVP email, phone, or full name — only your own party’s seating details are shown.",
      noMatch:
        "No RSVP found. Please enter your exact RSVP email, phone number, or full name as submitted, or ask our reception helpers at the door.",
      invalidQuery: "Please enter your RSVP email, phone number, or full name.",
      arrVenueLabel: "Venue",
      arrVenueVal: "The Glasshouse · Level 3",
      arrVenueSub: "Andaz by Hyatt, 5 Fraser St",
      arrTimeLabel: "Lunch Banquet",
      arrTimeVal: "12:00 PM Cocktail",
      arrTimeSub: "Seated lunch starts 12:30 PM",
      arrHelpLabel: "Need Help?",
      arrHelpVal: "Reception Desk",
      arrHelpSub: "Our helpers will guide you inside",
      welcome: "Welcome",
      yourTable: "Your Table",
      pending: "Pending",
      pendingNote:
        "Your table hasn’t been assigned just yet — please check back closer to the wedding or ask our reception desk on arrival.",
      yourParty: "Your Party",
      floorplanEyebrow: "Level 3 · Andaz by Hyatt",
      floorplanTitle: "Your Location in The Glasshouse",
      legendHighlight: "Your Table",
      youAreHere: "Your Table",
    },
    zh: {
      back: "← 返回婚礼请柬",
      eyebrow: "新加坡安达仕酒店（Andaz by Hyatt）· 3楼 The Glasshouse",
      title: "查询您的席位",
      subtitle: "请输入您提交出席回复（RSVP）时填写的邮箱、电话或完整姓名，即可查看您与家人的桌号。",
      loading: "正在加载席位图...",
      soonEyebrow: "2027年6月12日",
      soonTitle: "席位安排即将公布",
      soonCopy: "我们正在整理宴会厅的最终席位安排，请在婚礼临近时再回来查看！",
      backToInvite: "返回婚礼请柬",
      searchLabel: "输入您的 RSVP 邮箱、电话或完整姓名",
      searchPlaceholder: "RSVP 邮箱、电话或完整姓名...",
      findBtn: "查询席位",
      privacy: "为保护宾客隐私，需输入准确的 RSVP 邮箱、电话或完整姓名，且仅显示您同行亲友的席位信息。",
      noMatch: "未找到对应的出席记录。请确认您填写的邮箱、电话或完整姓名，或在入场处向接待人员查询。",
      invalidQuery: "请输入您的 RSVP 邮箱、电话号码或完整姓名。",
      arrVenueLabel: "宴会地点",
      arrVenueVal: "The Glasshouse · 3楼",
      arrVenueSub: "新加坡安达仕酒店（Andaz by Hyatt）",
      arrTimeLabel: "午宴时间",
      arrTimeVal: "中午 12:00 迎宾酒会",
      arrTimeSub: "12:30 午宴正式入席",
      arrHelpLabel: "需要协助？",
      arrHelpVal: "礼堂接待处",
      arrHelpSub: "现场接待人员将为您带位",
      welcome: "欢迎莅临",
      yourTable: "您的桌号",
      pending: "待安排",
      pendingNote: "您的桌号尚未最终分配，请在婚礼临近时再查询，或在入场处向接待人员确认。",
      yourParty: "同行亲友",
      floorplanEyebrow: "新加坡安达仕酒店（Andaz by Hyatt）· 3楼",
      floorplanTitle: "您在 The Glasshouse 的位置",
      legendHighlight: "您的餐桌",
      youAreHere: "您的餐桌",
    },
  };

  let currentLang = "en";
  let groups = [];
  let selectedGroup = null;

  const loadingEl = document.getElementById("seat-loading");
  const comingSoonEl = document.getElementById("seat-coming-soon");
  const lookupEl = document.getElementById("seat-lookup");
  const lookupForm = document.getElementById("seat-lookup-form");
  const searchInput = document.getElementById("seat-search-input");
  const noMatchEl = document.getElementById("seat-no-match");
  const arrivalPreviewEl = document.getElementById("seat-arrival-preview");
  const mapLegendEl = document.getElementById("seat-map-legend");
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

  function extractEmails(contactStr) {
    const raw = String(contactStr || "").toLowerCase();
    const found = raw.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g);
    return found || [];
  }

  function extractPhones(contactStr) {
    const raw = String(contactStr || "");
    // Split on / , ; or whitespace runs that separate multiple contacts, then pull digit runs
    const segments = raw.split(/[\/,;]+/);
    const set = new Set();
    segments.forEach(function (seg) {
      const digits = seg.replace(/\D/g, "");
      if (digits.length >= 8) {
        set.add(digits);
        set.add(digits.slice(-8));
      }
    });
    return Array.from(set);
  }

  function normalizeName(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  }

  function buildGroupNames(groupName, guests) {
    const set = new Set();
    function addVariants(raw) {
      const n = normalizeName(raw);
      if (!n) return;
      set.add(n);
      // Also allow matching without parenthetical annotations, e.g. "Emilin Ng (Bride's Mother)" -> "emilin ng"
      const stripped = normalizeName(raw.replace(/\([^)]*\)/g, "").replace(/（[^）]*）/g, ""));
      if (stripped) set.add(stripped);
    }
    addVariants(groupName);
    (guests || []).forEach(function (g) {
      addVariants(g.full_name);
    });
    return Array.from(set);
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
    if (selectedGroup) {
      renderSelectedGroup(selectedGroup);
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
        supabaseGet("rsvp_groups?select=id,group_name,primary_contact,attending&attending=eq.true"),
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
        const grpGuests = byGroup[grp.id] || [];
        return {
          id: grp.id,
          group_name: grp.group_name || "",
          emails: extractEmails(grp.primary_contact),
          phones: extractPhones(grp.primary_contact),
          names: buildGroupNames(grp.group_name, grpGuests),
          guests: grpGuests,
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

  function renderFloorplan(highlightTableIds) {
    const mineSet = new Set((highlightTableIds || []).filter(Boolean));
    tablesLayer.innerHTML = GLASSHOUSE_TABLES.map(function (tb) {
      const isMine = mineSet.has(tb.id);
      const cls = "seat-fp-table seat-fp-table--" + tb.type + (isMine ? " is-mine" : "");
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

  function renderSelectedGroup(group) {
    selectedGroup = group;

    resWelcome.textContent = t("welcome");
    resGuestName.textContent = group.group_name || (group.guests[0] && group.guests[0].full_name) || "Guest";

    const highlightedTables = [];
    (group.guests || []).forEach(function (member) {
      if (member.table_id && !highlightedTables.includes(member.table_id)) {
        highlightedTables.push(member.table_id);
      }
    });

    const primaryTableId = highlightedTables[0] || null;
    if (highlightedTables.length > 1) {
      resTableValue.textContent = highlightedTables.map(getTableDisplay).join(" · ");
    } else {
      resTableValue.textContent = getTableDisplay(primaryTableId);
    }
    resTableBadge.classList.toggle("is-pending", !primaryTableId);
    resPendingNote.hidden = Boolean(primaryTableId);

    resPartyName.textContent = "";

    const dietMap = DIETARY_LABELS[currentLang] || DIETARY_LABELS.en;
    resPartyList.innerHTML = (group.guests || [])
      .map(function (member) {
        const dietText =
          member.dietary && member.dietary !== "none" ? dietMap[member.dietary] || member.dietary : "";
        const tableTag = member.table_id
          ? '<span class="seat-tag">' + escapeHtml(getTableDisplay(member.table_id)) + "</span>"
          : '<span class="seat-tag seat-tag--pending">' + escapeHtml(t("pending")) + "</span>";
        const dietTag = dietText
          ? '<span class="seat-tag seat-tag--diet">' + escapeHtml(dietText) + "</span>"
          : "";

        return (
          '<li class="seat-party-member">' +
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

    if (mapLegendEl) {
      mapLegendEl.hidden = highlightedTables.length === 0;
    }
    renderFloorplan(highlightedTables);
    if (arrivalPreviewEl) arrivalPreviewEl.hidden = true;
    resultEl.hidden = false;
  }

  // Events
  document.querySelectorAll(".js-lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLanguage(btn.getAttribute("data-lang"));
    });
  });

  if (lookupForm) {
    lookupForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const rawQuery = (searchInput.value || "").trim();
      if (!rawQuery || rawQuery.length < 2) {
        noMatchEl.textContent = t("invalidQuery");
        noMatchEl.hidden = false;
        resultEl.hidden = true;
        if (arrivalPreviewEl) arrivalPreviewEl.hidden = false;
        selectedGroup = null;
        return;
      }

      const lower = rawQuery.toLowerCase();
      const normalized = normalizeName(rawQuery);
      const digitsOnly = rawQuery.replace(/\D/g, "");
      const looksLikePhone = digitsOnly.length >= 8 && !/[a-zA-Z\u4e00-\u9fff]/.test(rawQuery);

      let matched = null;
      if (lower.includes("@")) {
        matched = groups.find(function (grp) {
          return grp.emails.includes(lower);
        });
      } else if (looksLikePhone) {
        const last8 = digitsOnly.slice(-8);
        matched = groups.find(function (grp) {
          return grp.phones.includes(digitsOnly) || grp.phones.includes(last8);
        });
      } else {
        matched = groups.find(function (grp) {
          return grp.names.includes(normalized);
        });
      }

      if (!matched) {
        if (typeof window.va === "function") {
          window.va("event", { name: "seat_lookup", data: { found: false } });
        }
        noMatchEl.textContent = t("noMatch");
        noMatchEl.hidden = false;
        resultEl.hidden = true;
        if (arrivalPreviewEl) arrivalPreviewEl.hidden = false;
        selectedGroup = null;
        return;
      }

      if (typeof window.va === "function") {
        window.va("event", { name: "seat_lookup", data: { found: true } });
      }
      noMatchEl.hidden = true;
      renderSelectedGroup(matched);
      resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // Init
  applyLanguage("en");
  loadSeatingData();
})();
