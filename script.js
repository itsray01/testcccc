/* ==========================================================================
   Seah Yi & Charlene — Wedding Website Interactivity
   Countdown · Calendar (.ics) · Accordion · Lightbox · RSVP
   ========================================================================== */

(function () {
  "use strict";

  // Optional: Paste a Formspree or Web3Forms endpoint URL here to receive RSVP
  // submissions directly in your inbox (e.g. "https://formspree.io/f/xxxxxxx").
  const RSVP_ENDPOINT = "";

  // --------------------------------------------------------------------------
  // 1. Live Countdown (Saturday, 12 June 2027, 11:00 AM SGT / UTC+8)
  // --------------------------------------------------------------------------
  const weddingTimestamp = new Date("2027-06-12T11:00:00+08:00").getTime();
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");
  const cdSecs = document.getElementById("cd-secs");

  function pad(num) {
    return String(num).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = weddingTimestamp - now;

    if (diff <= 0) {
      cdDays.textContent = "00";
      cdHours.textContent = "00";
      cdMins.textContent = "00";
      cdSecs.textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    cdDays.textContent = String(days);
    cdHours.textContent = pad(hours);
    cdMins.textContent = pad(mins);
    cdSecs.textContent = pad(secs);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --------------------------------------------------------------------------
  // 2. Sticky Header Elevation, Active Nav Highlight & Mobile Drawer
  // --------------------------------------------------------------------------
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");
  const desktopNavLinks = document.querySelectorAll(".nav-link");
  const trackedSections = document.querySelectorAll("section[id]");

  function handleScrollHeader() {
    if (window.scrollY > 18) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }

  window.addEventListener("scroll", handleScrollHeader, { passive: true });
  handleScrollHeader();

  function setDrawerState(open) {
    navToggle.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileDrawer.classList.toggle("is-open", open);
  }

  navToggle.addEventListener("click", function () {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    setDrawerState(!isOpen);
  });

  mobileNavLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      setDrawerState(false);
    });
  });

  // Active nav link tracking on scroll
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            desktopNavLinks.forEach(function (link) {
              const isMatch = link.getAttribute("href") === "#" + id;
              link.classList.toggle("is-active", isMatch);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    trackedSections.forEach(function (sec) {
      navObserver.observe(sec);
    });
  }

  // --------------------------------------------------------------------------
  // 3. Scroll Reveal Animations (never leaves skipped sections hidden)
  // --------------------------------------------------------------------------
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  function revealAboveOrInView() {
    const thresholdY = window.innerHeight + 40;
    revealEls.forEach(function (el) {
      if (el.classList.contains("is-visible")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= thresholdY) {
        el.classList.add("is-visible");
      }
    });
  }

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
        revealAboveOrInView();
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.01 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });

    window.addEventListener("scroll", revealAboveOrInView, { passive: true });
    window.addEventListener("hashchange", function () {
      setTimeout(revealAboveOrInView, 120);
    });
    revealAboveOrInView();
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // --------------------------------------------------------------------------
  // 4. Calendar (.ics) Download Generator
  // --------------------------------------------------------------------------
  const calendarEvents = {
    cocktail: {
      filename: "seah-yi-and-charlene-cocktail-reception.ics",
      summary: "Seah Yi & Charlene — Cocktail Reception",
      dtStart: "20270612T030000Z", // 11:00 SGT
      dtEnd: "20270612T040000Z", // 12:00 SGT
      location: "Reception Area, Level 3, Andaz Singapore, 5 Fraser Street, Singapore 189354",
      description:
        "Cocktail Reception for Seah Yi & Charlene's Wedding. Attire: Formal Attire. Nearest MRT: Bugis (Exit D via DUO Galleria).",
    },
    banquet: {
      filename: "seah-yi-and-charlene-wedding-banquet.ics",
      summary: "Seah Yi & Charlene — Wedding Banquet",
      dtStart: "20270612T040000Z", // 12:00 SGT
      dtEnd: "20270612T073000Z", // 15:30 SGT
      location: "The Glasshouse, Level 3, Andaz Singapore, 5 Fraser Street, Singapore 189354",
      description:
        "Wedding Lunch Banquet for Seah Yi & Charlene. Doors open at 11:45. Attire: Formal Attire.",
    },
    full: {
      filename: "seah-yi-and-charlene-wedding.ics",
      summary: "Seah Yi & Charlene's Wedding",
      dtStart: "20270612T030000Z", // 11:00 SGT
      dtEnd: "20270612T073000Z", // 15:30 SGT
      location: "Andaz Singapore, Level 3, 5 Fraser Street, Singapore 189354",
      description:
        "11:00 Cocktail Reception (Reception Area, Level 3) & 12:00 Wedding Banquet (The Glasshouse, Level 3). Attire: Formal Attire.",
    },
  };

  function downloadICS(eventKey) {
    const ev = calendarEvents[eventKey];
    if (!ev) return;

    const uid = "seahyi-charlene-" + eventKey + "-20270612@wedding";
    const dtStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Seah Yi & Charlene Wedding//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + uid,
      "DTSTAMP:" + dtStamp,
      "DTSTART:" + ev.dtStart,
      "DTEND:" + ev.dtEnd,
      "SUMMARY:" + ev.summary,
      "LOCATION:" + ev.location,
      "DESCRIPTION:" + ev.description,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = ev.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  document.querySelectorAll(".js-download-ics").forEach(function (btn) {
    btn.addEventListener("click", function () {
      downloadICS(btn.getAttribute("data-event"));
    });
  });

  // --------------------------------------------------------------------------
  // 5. General Information (FAQ Accordion)
  // --------------------------------------------------------------------------
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const panelId = trigger.getAttribute("aria-controls");
      const panel = document.getElementById(panelId);
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";

      trigger.setAttribute("aria-expanded", String(!isExpanded));
      panel.classList.toggle("is-open", !isExpanded);
    });
  });

  // --------------------------------------------------------------------------
  // 6. Gallery Lightbox
  // --------------------------------------------------------------------------
  const galleryPhotos = [
    {
      src: "assets/images/couple-garden.jpg",
      alt: "Seah Yi and Charlene embracing and smiling beneath lush green trees by a quiet canal",
      caption: "Under the green canopy",
    },
    {
      src: "assets/images/couple-hero.jpg",
      alt: "Seah Yi and Charlene smiling in front of a glowing evening pavilion",
      caption: "Golden evening lights",
    },
    {
      src: "assets/images/couple-travel.jpg",
      alt: "Seah Yi and Charlene on a high-speed train platform wearing matching bucket hats",
      caption: "Off on another adventure",
    },
  ];

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let currentPhotoIndex = 0;

  function renderLightboxPhoto(index) {
    currentPhotoIndex = (index + galleryPhotos.length) % galleryPhotos.length;
    const photo = galleryPhotos[currentPhotoIndex];
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt;
    lightboxCaption.textContent = photo.caption + " (" + (currentPhotoIndex + 1) + " / " + galleryPhotos.length + ")";
  }

  function openLightbox(index) {
    renderLightboxPhoto(index);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".js-lightbox-trigger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const idx = parseInt(btn.getAttribute("data-index"), 10) || 0;
      openLightbox(idx);
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", function () {
    renderLightboxPhoto(currentPhotoIndex - 1);
  });
  lightboxNext.addEventListener("click", function () {
    renderLightboxPhoto(currentPhotoIndex + 1);
  });

  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (lightbox.classList.contains("is-open")) {
        closeLightbox();
      }
      if (mobileDrawer.classList.contains("is-open")) {
        setDrawerState(false);
      }
    } else if (lightbox.classList.contains("is-open")) {
      if (event.key === "ArrowLeft") {
        renderLightboxPhoto(currentPhotoIndex - 1);
      } else if (event.key === "ArrowRight") {
        renderLightboxPhoto(currentPhotoIndex + 1);
      }
    }
  });

  // --------------------------------------------------------------------------
  // 7. Interactive RSVP Form (with Local Persistence + Optional Endpoint)
  // --------------------------------------------------------------------------
  const STORAGE_KEY = "seahyi_charlene_rsvp_v1";
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpConfirmation = document.getElementById("rsvp-confirmation");
  const confirmationHeading = document.getElementById("confirmation-heading");
  const confirmationSubtext = document.getElementById("confirmation-subtext");
  const confirmationSummary = document.getElementById("confirmation-summary");
  const rsvpEditBtn = document.getElementById("rsvp-edit-btn");
  const rsvpError = document.getElementById("rsvp-error");
  const rsvpSubmitBtn = document.getElementById("rsvp-submit-btn");

  const attendingDetails = document.getElementById("attending-details");
  const partnerBlock = document.getElementById("partner-block");
  const attendanceRadios = document.querySelectorAll('input[name="attendance"]');
  const plusOneRadios = document.querySelectorAll('input[name="plusOne"]');

  function syncConditionalFields() {
    const isAttending = document.getElementById("rsvp-attending-yes").checked;
    const hasPlusOne = document.getElementById("plus-one-yes").checked;

    attendingDetails.hidden = !isAttending;
    partnerBlock.hidden = !(isAttending && hasPlusOne);
  }

  attendanceRadios.forEach(function (radio) {
    radio.addEventListener("change", syncConditionalFields);
  });
  plusOneRadios.forEach(function (radio) {
    radio.addEventListener("change", syncConditionalFields);
  });
  syncConditionalFields();

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showConfirmation(data) {
    const fullName = data.firstName + " " + data.lastName;
    const isAttending = data.attendance === "attending";

    confirmationHeading.textContent = isAttending
      ? "We Can\u2019t Wait to Celebrate, " + data.firstName + "!"
      : "Thank You for Letting Us Know, " + data.firstName;

    confirmationSubtext.textContent = isAttending
      ? "Your RSVP for Saturday, 12 June 2027 at Andaz Singapore has been saved."
      : "We will miss having you there, and we truly appreciate your warm wishes.";

    const rows = [
      "<p><strong>Guest:</strong> " + escapeHtml(fullName) + "</p>",
      "<p><strong>Response:</strong> " +
        (isAttending ? "Joyfully Accepts" : "Regretfully Declines") +
        "</p>",
    ];

    if (isAttending) {
      if (data.plusOne === "yes" && data.partnerName) {
        rows.push(
          "<p><strong>Spouse / Partner:</strong> " +
            escapeHtml(data.partnerName) +
            " (" +
            escapeHtml(data.partnerDietary) +
            ")</p>"
        );
      }
      rows.push("<p><strong>Dietary Needs:</strong> " + escapeHtml(data.dietary) + "</p>");
    }

    if (data.note) {
      rows.push("<p><strong>Note:</strong> " + escapeHtml(data.note) + "</p>");
    }

    confirmationSummary.innerHTML = rows.join("");
    rsvpForm.hidden = true;
    rsvpConfirmation.hidden = false;
  }

  function populateFormFromData(data) {
    document.getElementById("rsvp-first-name").value = data.firstName || "";
    document.getElementById("rsvp-last-name").value = data.lastName || "";
    document.getElementById("rsvp-contact").value = data.contact || "";
    document.getElementById("rsvp-attending-yes").checked = data.attendance !== "declining";
    document.getElementById("rsvp-attending-no").checked = data.attendance === "declining";
    document.getElementById("plus-one-yes").checked = data.plusOne === "yes";
    document.getElementById("plus-one-no").checked = data.plusOne !== "yes";
    document.getElementById("partner-name").value = data.partnerName || "";
    document.getElementById("partner-dietary").value = data.partnerDietary || "No restrictions";
    document.getElementById("rsvp-dietary").value = data.dietary || "No restrictions";
    document.getElementById("rsvp-note").value = data.note || "";
    syncConditionalFields();
  }

  // Restore saved RSVP on page reload if present
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.firstName && parsed.lastName) {
        populateFormFromData(parsed);
        showConfirmation(parsed);
      }
    }
  } catch (e) {
    // Ignore storage access restrictions
  }

  rsvpEditBtn.addEventListener("click", function () {
    rsvpConfirmation.hidden = true;
    rsvpForm.hidden = false;
    document.getElementById("rsvp-first-name").focus();
  });

  rsvpForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    rsvpError.textContent = "";
    rsvpError.classList.remove("is-visible");

    const firstName = document.getElementById("rsvp-first-name").value.trim();
    const lastName = document.getElementById("rsvp-last-name").value.trim();
    const contact = document.getElementById("rsvp-contact").value.trim();
    const attendance = document.getElementById("rsvp-attending-yes").checked
      ? "attending"
      : "declining";
    const plusOne = document.getElementById("plus-one-yes").checked ? "yes" : "no";
    const partnerName = document.getElementById("partner-name").value.trim();
    const partnerDietary = document.getElementById("partner-dietary").value;
    const dietary = document.getElementById("rsvp-dietary").value;
    const note = document.getElementById("rsvp-note").value.trim();

    if (!firstName || !lastName) {
      rsvpError.textContent = "Please enter both your first and last name.";
      rsvpError.classList.add("is-visible");
      return;
    }

    if (attendance === "attending" && plusOne === "yes" && !partnerName) {
      rsvpError.textContent = "Please enter your spouse or partner\u2019s name.";
      rsvpError.classList.add("is-visible");
      return;
    }

    const payload = {
      firstName,
      lastName,
      contact,
      attendance,
      plusOne: attendance === "attending" ? plusOne : "no",
      partnerName: attendance === "attending" && plusOne === "yes" ? partnerName : "",
      partnerDietary: attendance === "attending" && plusOne === "yes" ? partnerDietary : "",
      dietary: attendance === "attending" ? dietary : "",
      note,
      submittedAt: new Date().toISOString(),
    };

    if (RSVP_ENDPOINT) {
      rsvpSubmitBtn.disabled = true;
      rsvpSubmitBtn.textContent = "Sending...";
      try {
        const res = await fetch(RSVP_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error("Submission failed");
        }
      } catch (err) {
        rsvpError.textContent =
          "Could not send right now. Please try again or use the Joy RSVP link below.";
        rsvpError.classList.add("is-visible");
        rsvpSubmitBtn.disabled = false;
        rsvpSubmitBtn.textContent = "Send RSVP";
        return;
      } finally {
        rsvpSubmitBtn.disabled = false;
        rsvpSubmitBtn.textContent = "Send RSVP";
      }
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      // Ignore storage access restrictions
    }

    showConfirmation(payload);
  });
})();
