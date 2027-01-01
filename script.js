/* ==========================================================================
   Seah Yi & Charlene — Wedding Website Interactivity
   Bilingual (EN/ZH) · Dual Maps (Leaflet 2D + MapLibre 3D) · Wishes Wall
   Countdown · Calendar (.ics) · Accordion · Lightbox · RSVP
   ========================================================================== */

(function () {
  "use strict";

  function trackVercelEvent(name, data) {
    try {
      if (typeof window.va === "function") {
        window.va("event", data ? { name: name, data: data } : { name: name });
      }
    } catch (e) {
      // ignore analytics errors
    }
  }

  // Optional external backends (leave blank for client-side localStorage mode):
  // Paste a Google Apps Script Web App URL or Supabase/Firebase REST endpoint
  // so RSVPs and public wishes sync live across all visitors.
  const WEDDING_CFG = (typeof window !== "undefined" && window.WEDDING_CONFIG) || {};
  const SUPABASE_URL = (WEDDING_CFG.SUPABASE_URL || "").replace(/\/+$/, "");
  const SUPABASE_ANON_KEY = WEDDING_CFG.SUPABASE_ANON_KEY || "";
  function buildSupabaseHeaders(extra) {
    const base = { apikey: SUPABASE_ANON_KEY };
    if (SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.startsWith("sb_publishable_")) {
      base.Authorization = "Bearer " + SUPABASE_ANON_KEY;
    }
    return Object.assign(base, extra || {});
  }
  const GOOGLE_SHEETS_WEBHOOK_URL = (WEDDING_CFG.GOOGLE_SHEETS_WEBHOOK_URL || "").trim();
  const RSVP_ENDPOINT = "";
  const WISHES_ENDPOINT = "";

  // Free OneMap Singapore Proxy URL (Cloudflare Worker in ./cloudflare-worker/worker.js).
  // Paste your deployed Worker URL below (e.g. "https://wedding-onemap-proxy.yourname.workers.dev")
  // to unlock live Singapore postal code autocomplete + MRT/Bus & Drive routing with zero credit card.
  const ONEMAP_PROXY_URL = (
    (typeof window !== "undefined" && window.ONEMAP_PROXY_URL) ||
    "https://wedding-onemap.raytan-sp.workers.dev"
  ).replace(/\/+$/, "");

  // Optional Google Maps Platform browser API keys (fallback if not using OneMap proxy)
  const GOOGLE_PLACES_API_KEY =
    (typeof window !== "undefined" && (window.GOOGLE_PLACES_API_KEY || window.GOOGLE_MAPS_API_KEY)) ||
    "";
  const GOOGLE_ROUTES_API_KEY =
    (typeof window !== "undefined" && (window.GOOGLE_ROUTES_API_KEY || window.GOOGLE_MAPS_API_KEY)) ||
    "";

  // --------------------------------------------------------------------------
  // 1. Bilingual Translations (English & Simplified Chinese - Singapore)
  // --------------------------------------------------------------------------
  const TRANSLATIONS = {
    en: {
      pageTitle: "Seah Yi & Charlene | 12 June 2027 · Andaz by Hyatt",
      skip: "Skip to content",
      "nav.welcome": "Welcome",
      "nav.couple": "The Couple",
      "nav.schedule": "Schedule",
      "nav.moments": "Moments",
      "nav.faq": "General Info",
      "nav.faqFull": "General Information",
      "nav.wishes": "Wishes",
      "nav.seat": "Find My Seat",
      "nav.rsvp": "RSVP",
      "nav.mobileRsvp": "RSVP by 12 March 2027",
      "hero.eyebrow": "You Are Warmly Invited",
      "hero.date": "Saturday, 12 June 2027",
      "hero.venuePrefix": "Andaz by Hyatt",
      "hero.rsvpCta": "RSVP Now",
      "hero.scheduleCta": "View Schedule",
      "hero.deadline": "Kindly respond by 12 March 2027",
      "hero.captionVenue": "Andaz by Hyatt",
      "countdown.days": "Days",
      "countdown.hours": "Hours",
      "countdown.mins": "Mins",
      "countdown.secs": "Secs",
      "welcome.quote": "“With joyful hearts, we invite you to celebrate our wedding.”",
      "welcome.subcopy":
        "Your presence and blessings would mean so much to us as we begin this beautiful journey together. We look forward to sharing an unforgettable afternoon with our dearest family and friends.",
      "couple.eyebrow": "The Couple",
      "couple.subtitle": "Two hearts, countless adventures together, and one joyful celebration ahead.",
      "couple.groomRole": "The Groom",
      "couple.brideRole": "The Bride",
      "story.eyebrow": "Our Story",
      "story.title": "From First Hello to Forever",
      "story.m1Tag": "Chapter I",
      "story.m1Title": "A Match on Hinge",
      "story.m1Desc": "We swiped right on each other on Hinge and chatted on and off at first — little sparks that kept bringing us back.",
      "story.m2Tag": "17 Oct 2023",
      "story.m2Title": "First Date at a Cafe",
      "story.m2Desc": "Seah Yi invited Charlene out for our very first meeting at a cozy cafe — which quickly led to many more dates (well beyond just cafes).",
      "story.m3Tag": "25 Dec 2023",
      "story.m3Title": "Officially Together",
      "story.m3Desc": "The sweetest Christmas Day — we made it official on 25 December 2023 and started our chapter as a couple.",
      "story.m4Tag": "30 Apr 2026",
      "story.m4Title": "She Said Yes in Thailand",
      "story.m4Desc": "While on a family trip together in Thailand, Seah Yi popped the question — surrounded by love, laughter, and our closest family.",
      "schedule.eyebrow": "The Wedding Day",
      "schedule.title": "Schedule & Venue",
      "schedule.subtitle": "Join us at <strong>Andaz by Hyatt</strong> for an afternoon of cocktails, dining, and celebration.",
      "schedule.cocktailTitle": "Cocktail Reception",
      "schedule.cocktailVenue": "Reception Area, Level 3 · <strong>Andaz by Hyatt</strong>",
      "schedule.cocktailDesc":
        "Arrive early to mingle with loved ones, enjoy pre-lunch drinks and light refreshments, and capture photos with us before the ballroom doors open.",
      "schedule.banquetTitle": "Lunch Banquet",
      "schedule.banquetVenue": "The Glasshouse, Level 3 · <strong>Andaz by Hyatt</strong>",
      "schedule.banquetDesc":
        "Doors to The Glasshouse open at 11:45. Please be seated by 12:00 as we welcome you for our wedding lunch banquet, toasts, and afternoon celebration.",
      "schedule.labelVenue": "Venue",
      "schedule.labelAttire": "Attire",
      "schedule.formalAttire": "Formal Attire",
      "schedule.addIcs": "Add to Calendar (.ics)",
      "schedule.googleCal": "Google Calendar",
      "attire.eyebrow": "Dress Code Palette",
      "attire.title": "Formal Attire",
      "attire.desc":
        "Lounge suits, cocktail dresses, or evening gowns. Inspired by soft champagne, sage olive, warm taupe, and classic charcoal tones.",
      "attire.champagne": "Champagne",
      "attire.sage": "Sage Olive",
      "attire.taupe": "Warm Taupe",
      "attire.charcoal": "Charcoal",
      "map.getDirections": "Get Directions",
      "map.postalPh": "Postal code, e.g. 238801",
      "map.routeBtn": "Search",
      "map.modeBright": "Bright",
      "map.modeSatellite": "Satellite",
      "map.modeTransit": "Public Transport",
      "map.modeDrive": "Drive",
      "map.clearRoute": "Clear",
      "map.openRouteGoogle": "Open in Google Maps",
      "map.fastest": "Fastest",
      "map.fewestTransfers": "Fewest Transfers",
      "map.alternative": "Alternative",
      "map.searching": "Searching Singapore addresses...",
      "map.calculating": "Calculating route to Andaz by Hyatt...",
      "map.noMatches": "No matching Singapore address found. Try a 6-digit postal code or area.",
      "map.noRoute": "Unable to fetch route right now. Open Google Maps below for live directions.",
      "map.transferSingular": "1 transfer",
      "map.transferPlural": "{n} transfers",
      "map.directTransit": "Direct",
      "map.stopSingular": "1 stop",
      "map.stopPlural": "{n} stops",
      "map.transitFallbackNotice":
        "Live MRT & Bus steps load directly here once your free OneMap Cloudflare Worker URL is added in script.js.",
      "map.transitApprox": "Est. Public Transport",
      "map.transitStartStep": "Depart from {origin}",
      "map.transitStartMeta": "Take nearest MRT or Bus toward Bugis MRT (EW12 / DT14)",
      "map.transitFinalStep": "Alight at Bugis MRT (EW12 / DT14), Exit D",
      "map.transitFinalMeta": "3 min sheltered walk via DUO Galleria to Andaz by Hyatt",
      "map.driveArrive": "Arrive at Andaz by Hyatt (DUO Car Park / Main Lobby)",
      "map.venuePill": "Andaz by Hyatt · Bugis",
      "map.openMapsPill": "Open in Maps ↗",
      "map.focusOverview": "Overview",
      "map.focusVenue": "Andaz by Hyatt",
      "map.focusMrt": "Bugis MRT",
      "map.focusParking": "Car Park",
      "map.legendWalk": "Sheltered MRT Linkway",
      "map.legendDrive": "Car Park Approach",
      "map.pinVenue": "Andaz by Hyatt",
      "map.pinVenueDesc":
        "5 Fraser Street, Singapore 189354 · Main Lobby drop-off. Take the lifts to Level 3 for the Reception Area & The Glasshouse.",
      "map.pinMrt": "Bugis MRT (Exit D)",
      "map.pinMrtDesc":
        "EW12 / DT14 · Follow the sheltered underground linkway through DUO Galleria straight into Andaz by Hyatt (~3 min walk).",
      "map.pinParking": "DUO Car Park",
      "map.pinParkingDesc":
        "Second basement entrance along Fraser Street — connects directly to the Andaz by Hyatt lift lobby.",
      "map.pinHospital": "Raffles Hospital Turn-In",
      "map.pinHospitalDesc":
        "Landmark on North Bridge Road — turn onto Fraser Street at this corner to reach the DUO car park.",
      "venue.eyebrow": "Getting There",
      "venue.name": "<strong>Andaz by Hyatt</strong>",
      "venue.mrtTitle": "By MRT",
      "venue.mrtDesc":
        "Bugis MRT Station (EW12 / DT14), Exit D — follow the sheltered underground linkway through DUO Galleria directly to <strong>Andaz by Hyatt</strong>.",
      "venue.carTitle": "By Car & Parking",
      "venue.carDesc":
        "Turn onto Fraser Street from North Bridge Road near Raffles Hospital and enter the DUO basement car park via the second entrance for direct lift lobby access.",
      "venue.grabTitle": "By Taxi or Grab",
      "venue.grabPrefix": "Drop off at <strong>Andaz by Hyatt</strong> Main Lobby,",
      "venue.openMaps": "Open in Google Maps",
      "transit.eyebrow": "By Public Transport",
      "transit.title": "Getting here from Bugis MRT",
      "transit.minUnit": "min",
      "transit.meta": "Direct Linkway · Sheltered Walk",
      "transit.step1Title": "Bugis MRT",
      "transit.step1Desc": "Alight at Bugis Station and follow signs toward Exit D.",
      "transit.step1Foot": "East-West Line · Downtown Line",
      "transit.conn1Pill": "Exit D · 1 min",
      "transit.conn1Sub": "To DUO Galleria",
      "transit.step2Badge": "B3 Linkway",
      "transit.step2Title": "DUO Galleria",
      "transit.step2Desc":
        "Walk straight through the air-conditioned underground linkway following hotel signs.",
      "transit.step2Foot": "Fully Sheltered · Rain or Shine",
      "transit.conn2Pill": "Walk ~2 min",
      "transit.conn2Sub": "Direct Lift Access",
      "transit.step3Badge": "Level 3",
      "transit.step3Title": "<strong>Andaz by Hyatt</strong>",
      "transit.step3Desc": "Take the lifts up to Level 3 for the Reception Area & The Glasshouse.",
      "transit.step3Foot": "Reception Area · The Glasshouse",
      "gallery.eyebrow": "Pre-Wedding & Proposal",
      "gallery.title": "Moments Together",
      "gallery.subtitle": "From sunrise proposal to alpine meadows. Click any photograph to view full screen.",
      "gallery.cap0": "Across the golden meadow",
      "gallery.cap1": "On top of the world",
      "gallery.cap2": "The proposal at sunrise",
      "gallery.cap3": "Forever begins",
      "gallery.cap4": "She said yes",
      "gallery.cap5": "Joy beneath the peaks",
      "gallery.cap6": "Highland editorial",
      "gallery.cap7": "Sunlit laughter",
      "gallery.cap8": "Sunset peaks & open roads",
      "gallery.cap9": "Golden hour",
      "gallery.cap10": "Carried by the mountain wind",
      "gallery.viewAlbum": "View Full Album (29 Photos)",
      "gallery.hideAlbum": "Show Fewer Photos",
      "gallery.cap11": "Quiet alpine poise",
      "gallery.cap12": "Charting our next adventure",
      "gallery.cap13": "Laughter on the road",
      "gallery.cap14": "Laughing under open skies",
      "gallery.cap15": "Lantern light at dusk",
      "gallery.cap16": "Mountain horizon",
      "gallery.cap17": "Arms wide to the peaks",
      "gallery.cap18": "Hand in hand above the clouds",
      "gallery.cap19": "Back to back at twilight",
      "gallery.cap20": "Walking toward forever",
      "gallery.cap21": "Grace in white",
      "gallery.cap22": "Across the snow-capped valley",
      "gallery.cap23": "Riding into the mountains",
      "gallery.cap24": "Blue sky editorial",
      "gallery.cap25": "Highland elegance",
      "gallery.cap26": "Running through the meadow",
      "gallery.cap27": "Beneath the snow peaks",
      "gallery.cap28": "By the alpine river",
      "gallery.view": "View",
      "cd.days": "Days",
      "cd.hours": "Hours",
      "cd.mins": "Minutes",
      "cd.secs": "Seconds",
      "cd.today": "Today is the day! We can’t wait to celebrate with you.",
      "games.eyebrow": "Play Along",
      "games.title": "A Little Fun Before Lunch",
      "games.subtitle": "Cast your live vote on the couple and test how well you really know Seah Yi & Charlene.",
      "poll.eyebrow": "Live Guest Poll",
      "poll.title": "Who’s More Likely To…",
      "poll.desc": "Tap your pick to see how everyone else voted in real time.",
      "trivia.eyebrow": "5-Question Quiz",
      "trivia.title": "How Well Do You Know Us?",
      "trivia.desc": "Guess the right answers about Seah Yi & Charlene to see your score.",
      "games.chibiCaption": "Seah Yi & Charlene · See you at The Glasshouse, 12 June 2027",
      "games.chibiTab": "Chibi Keepsake",
      "dock.rsvpSub": "By 12 Mar 2027",
      "dock.wishesSub": "Leave a Note",
      "dock.schedSub": "11:00 – 15:30",
      "dock.seatSub": "The Glasshouse",
      "dock.faqSub": "Parking & FAQ",
      "welcome.parents": "Together with our parents,<br/><strong>Mr Seah Teck Soon &amp; Mdm Tan Say Choo</strong><br/>and<br/><strong>Mdm Ng Siok Hiang Emilin</strong><br/>request the honour of your presence at our wedding celebration.",
      "schedule.lunar": "12.06.2027 · 农历丁未年五月初八 星期六",
      "itinerary.rom": "ROM Ceremony",
      "itinerary.romSub": "Solemnisation",
      "itinerary.tea": "Tea Ceremony",
      "itinerary.teaSub": "Family Tradition",
      "itinerary.cocktail": "Cocktail Reception",
      "itinerary.cocktailSub": "Drinks & Photos",
      "itinerary.lunch": "Lunch Banquet",
      "itinerary.lunchSub": "The Glasshouse",
      "faq.eyebrow": "Good to Know",
      "faq.title": "General Information",
      "faq.subtitle": "Everything you need to know ahead of Saturday, 12 June 2027.",
      "faq.q1": "When is the RSVP deadline?",
      "faq.a1":
        "Please RSVP by 12 March 2027 so we can finalise our headcount, seating plan, and menu arrangements with the hotel.",
      "faq.q2": "Can I bring a guest?",
      "faq.a2":
        "Spouses and partners are warmly welcome! Kindly include their details when submitting your RSVP, and we’ll be happy to make the necessary arrangements.",
      "faq.q3": "Where can I park?",
      "faq.a3a":
        "Parking is available at DUO. To access Fraser Street, turn from North Bridge Road at the corner near Raffles Hospital. Continue along Fraser Street and enter the car park through the second basement entrance, which leads directly to the lift lobby of <strong>Andaz by Hyatt</strong>.",
      "faq.a3b":
        "Please check with our reception desk on Level 3 regarding complimentary parking coupons on the day.",
      "faq.q4": "How do I get there by MRT or Grab?",
      "faq.a4a":
        "By MRT: Alight at Bugis MRT Station (East-West Line EW12 / Downtown Line DT14) and take Exit D. Follow the sheltered underground walkway through DUO Galleria straight into <strong>Andaz by Hyatt</strong>.",
      "faq.a4bPrefix": "By Taxi or Grab: Set your destination to <strong>Andaz by Hyatt</strong>,",
      "faq.q5": "What is the dress code?",
      "faq.a5":
        "Formal Attire. As The Glasshouse is air-conditioned, you may wish to bring a light shawl or jacket.",
      "faq.q6": "Are dietary restrictions accommodated?",
      "faq.a6":
        "Yes, of course. Please indicate any allergies or dietary preferences (such as vegetarian or halal / no pork, no lard menus) in the RSVP form below so we can arrange your meal with the <strong>Andaz by Hyatt</strong> culinary team.",
      "faq.q7": "Who should I contact if I have questions?",
      "faq.a7":
        "If your plans change or you have any questions about the celebration, please feel free to reach out directly to Seah Yi or Charlene.",
      "rsvp.eyebrow": "Kindly Respond by 12 March 2027",
      "rsvp.title": "RSVP",
      "rsvp.subtitle":
        "We would be honoured to celebrate with you on Saturday, 12 June 2027 at <strong>Andaz by Hyatt</strong>.",
      "rsvp.firstName": "First Name",
      "rsvp.firstNamePh": "e.g. Wei Lin",
      "rsvp.lastName": "Last Name",
      "rsvp.lastNamePh": "e.g. Tan",
      "rsvp.contact": "Phone or Email",
      "rsvp.contactOpt": "(for wedding updates)",
      "rsvp.contactPh": "+65 9123 4567 or email",
      "rsvp.attendingQ": "Will you be attending?",
      "rsvp.acceptTitle": "Joyfully Accepts",
      "rsvp.acceptSub": "Can’t wait to celebrate",
      "rsvp.declineTitle": "Regretfully Declines",
      "rsvp.declineSub": "Sending love from afar",
      "nav.admin": "Couple Admin",
      "rsvp.plusOneQ": "Are you attending with a partner, family, or guests?",
      "rsvp.justMe": "Just Me",
      "rsvp.oneGuest": "1 guest",
      "rsvp.withParty": "With Partner / Family",
      "rsvp.partySub": "Consolidate group for seating",
      "rsvp.groupName": "Party / Family Name",
      "rsvp.groupNamePh": "e.g. Tan Family or NUS Friends",
      "rsvp.partyMembersTitle": "Additional Guests in Your Party",
      "rsvp.addGuestBtn": "+ Add Guest",
      "rsvp.memberNamePh": "Guest full name",
      "rsvp.yourDietary": "Your Dietary Requirements",
      "rsvp.noteLabel": "Notes & Allergies",
      "rsvp.noteLabelDecline": "Message for the Couple",
      "rsvp.optional": "(optional)",
      "rsvp.notePh": "Any specific allergies or seating notes for the couple...",
      "rsvp.notePhDecline": "Send your warm wishes or a quick note to Seah Yi & Charlene...",
      "rsvp.submit": "Send RSVP",
      "rsvp.saveDay": "Save Wedding Day (.ics)",
      "rsvp.updateBtn": "Update Response",
      "rsvp.errName": "Please enter both your first and last name.",
      "rsvp.errSide": "Please select whether you are from the Groom’s or Bride’s side.",
      "rsvp.errPartner": "Please enter at least one additional guest’s name (or switch to Just Me).",
      "rsvp.sideLabel": "Guest of (Bride / Groom)",
      "rsvp.sidePh": "Select Bride’s or Groom’s side...",
      "rsvp.sideGroom": "Groom’s side (Seah Yi)",
      "rsvp.sideBride": "Bride’s side (Charlene)",
      "rsvp.sideBoth": "Both (Seah Yi & Charlene)",
      "rsvp.confirmYesTitle": "We Can’t Wait to Celebrate, {name}!",
      "rsvp.confirmYesSub": "Your RSVP for Saturday, 12 June 2027 at Andaz by Hyatt has been saved.",
      "rsvp.confirmNoTitle": "Thank You for Letting Us Know, {name}",
      "rsvp.confirmNoSub": "We will miss having you there, and we truly appreciate your warm wishes.",
      "rsvp.summaryGuest": "Primary Guest",
      "rsvp.summaryGroup": "Party Group",
      "rsvp.summaryResp": "Response",
      "rsvp.summaryParty": "Party Members",
      "rsvp.summaryDiet": "Dietary Needs",
      "rsvp.summaryNote": "Note",
      "diet.none": "No dietary restrictions",
      "diet.veg": "Vegetarian",
      "diet.halal": "Halal / No Pork, No Lard",
      "diet.seafood": "Seafood Allergy",
      "diet.kids": "Kids Meal / Baby Chair",
      "diet.allergy": "Allergy (please specify)",
      "diet.other": "Special Diet / Other (please specify)",
      "diet.allergyPh": "Allergy to what? (e.g. peanuts, shellfish, dairy, alcohol)",
      "diet.otherPh": "What kind of special diet? (e.g. vegan, gluten-free, no beef)",
      "rsvp.errDietDetail": "Please specify the allergy or special diet details.",
      "wishes.eyebrow": "Digital Guestbook",
      "wishes.title": "Wishes for the Couple",
      "wishes.subtitle":
        "Leave a blessing, toast, or favourite memory for Seah Yi & Charlene. Sign your name or switch on anonymous posting anytime.",
      "wishes.composerTitle": "Leave a Wish",
      "wishes.composerSub": "Share a warm note to brighten their wedding countdown.",
      "wishes.anonTitle": "Post anonymously",
      "wishes.anonHint": "Off by default — switch on to hide your name",
      "wishes.nameLabel": "Your Name",
      "wishes.namePh": "e.g. Uncle David & Auntie Mei",
      "wishes.msgLabel": "Your Blessing",
      "wishes.msgPh": "Wishing Seah Yi & Charlene a lifetime of laughter, travel, and love...",
      "wishes.submit": "Post Wish",
      "wishes.wallHeading": "Guestbook Wall",
      "wishes.countSingular": "1 Wish",
      "wishes.countPlural": "{n} Wishes",
      "wishes.anonymous": "Anonymous",
      "wishes.errEmpty": "Please write a short blessing before posting.",
      "wishes.posted": "Your wish has been added to the wall.",
      "wishes.justNow": "Just now",
      "env.top": "A Wedding Invitation",
      "env.cardSub": "You Are Warmly Invited",
      "env.hint": "Tap the wax seal to open",
      "env.skip": "Skip",
      "wishes.photoLabel": "Photograph",
      "wishes.photoOpt": "(optional)",
      "wishes.photoCta": "Attach a selfie or throwback photo",
      "wishes.photoSub": "Optional · Auto-framed",
      "wishes.photoRemove": "Remove",
      "wishes.filterAll": "All",
      "wishes.filterPhotos": "Photos",
      "wishes.filterNotes": "Notes",
      "wishes.close": "Close",
      "wishes.emptyAll": "Be the first to leave a warm blessing or photo for Seah Yi & Charlene.",
      "wishes.emptyFilter": "No wishes in this category yet.",
      "footer.meta": "Seah Yi & Charlene · 12 June 2027 · <strong>Andaz by Hyatt</strong>",
    },
    zh: {
      pageTitle: "Seah Yi & Charlene 婚礼请柬 | 2027年6月12日 · 新加坡安达仕酒店（Andaz by Hyatt）",
      skip: "跳至主要内容",
      "nav.welcome": "欢迎",
      "nav.couple": "新人介绍",
      "nav.schedule": "婚礼流程",
      "nav.moments": "甜蜜瞬间",
      "nav.faq": "温馨提示",
      "nav.faqFull": "温馨提示",
      "nav.wishes": "祝福墙",
      "nav.seat": "查询席位",
      "nav.rsvp": "出席回复",
      "nav.mobileRsvp": "立即回复出席 · RSVP",
      "hero.eyebrow": "诚挚邀请您见证我们的幸福",
      "hero.date": "2027年6月12日（星期六）",
      "hero.venuePrefix": "新加坡安达仕酒店 Andaz by Hyatt",
      "hero.rsvpCta": "立即回复出席",
      "hero.scheduleCta": "查看婚礼流程",
      "hero.deadline": "敬请于 2027年3月12日 前回复",
      "hero.captionVenue": "新加坡安达仕酒店（Andaz by Hyatt）",
      "countdown.days": "天",
      "countdown.hours": "时",
      "countdown.mins": "分",
      "countdown.secs": "秒",
      "welcome.quote": "“怀着满心的喜悦，我们诚挚邀请您参加我们的婚礼。”",
      "welcome.subcopy":
        "在我们携手迈向人生新篇章的美好时刻，您的到来与祝福对我们意义非凡。期待与挚爱的家人和朋友共度一个温馨难忘的午后。",
      "couple.eyebrow": "佳偶天成",
      "couple.subtitle": "两颗相爱的心，无数并肩同行的旅程，以及即将到来的幸福庆典。",
      "couple.groomRole": "新郎 · The Groom",
      "couple.brideRole": "新娘 · The Bride",
      "story.eyebrow": "我们的故事",
      "story.title": "从初遇，到余生",
      "story.m1Tag": "第一章",
      "story.m1Title": "Hinge 上的缘分",
      "story.m1Desc": "一切始于我们在 Hinge 上互相配对。起初断断续续地聊着天，却在不经意间留下了彼此的身影。",
      "story.m2Tag": "2023年10月17日",
      "story.m2Title": "咖啡馆初遇",
      "story.m2Desc": "Seah Yi 约她出门约会，我们在一家温馨的咖啡馆初次见面，从此开启了许多不止于咖啡馆的甜蜜约会。",
      "story.m3Tag": "2023年12月25日",
      "story.m3Title": "正式在一起",
      "story.m3Desc": "最甜蜜的圣诞节 —— 2023年12月25日，我们正式牵手，开启属于彼此的恋爱篇章。",
      "story.m4Tag": "2026年4月30日",
      "story.m4Title": "泰国浪漫求婚",
      "story.m4Desc": "在与家人同游泰国的旅途中，Seah Yi 浪漫求婚，在挚爱家人的见证与祝福下许下一生的约定。",
      "schedule.eyebrow": "婚礼当天",
      "schedule.title": "婚礼流程与交通指南",
      "schedule.subtitle": "诚邀您莅临<strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>，共赴鸡尾酒招待会与午宴庆典。",
      "schedule.cocktailTitle": "鸡尾酒招待会",
      "schedule.cocktailVenue": "3楼迎宾区 Reception Area · <strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>",
      "schedule.cocktailDesc":
        "欢迎提前到场与亲友寒暄小聚，享用午宴前饮品与茶点，并在宴会厅开门前与我们合影留念。",
      "schedule.banquetTitle": "婚宴午宴",
      "schedule.banquetVenue": "3楼 The Glasshouse 宴会厅 · <strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>",
      "schedule.banquetDesc":
        "宴会厅将于 11:45 开放入场，敬请于 12:00 前入席，与我们共同举杯享用婚宴午宴、见证幸福时刻。",
      "schedule.labelVenue": "地点",
      "schedule.labelAttire": "着装",
      "schedule.formalAttire": "正式礼服（Formal Attire）",
      "schedule.addIcs": "添加到日历 (.ics)",
      "schedule.googleCal": "Google 日历",
      "attire.eyebrow": "建议着装色系",
      "attire.title": "正式礼服 · Formal Attire",
      "attire.desc":
        "建议穿着西装套装、鸡尾酒裙或晚礼服。推荐温柔的香槟金、鼠尾草绿、暖灰褐或经典深炭灰色系。",
      "attire.champagne": "香槟金",
      "attire.sage": "鼠尾草绿",
      "attire.taupe": "暖灰褐",
      "attire.charcoal": "深炭灰",
      "map.getDirections": "路线导航",
      "map.postalPh": "输入邮编（如 238801）",
      "map.routeBtn": "查询",
      "map.modeBright": "简约地图",
      "map.modeSatellite": "卫星",
      "map.modeTransit": "公共交通",
      "map.modeDrive": "驾车",
      "map.clearRoute": "清除",
      "map.openRouteGoogle": "在 Google 地图中打开路线",
      "map.fastest": "最快",
      "map.fewestTransfers": "最少换乘",
      "map.alternative": "备选路线",
      "map.searching": "正在搜索新加坡地址...",
      "map.calculating": "正在规划前往新加坡安达仕酒店的路线...",
      "map.noMatches": "未找到匹配的新加坡地址，请尝试 6 位邮编或地区名称。",
      "map.noRoute": "暂时无法规划路线，请点击下方在 Google 地图中查看实时导航。",
      "map.transferSingular": "换乘 1 次",
      "map.transferPlural": "换乘 {n} 次",
      "map.directTransit": "直达",
      "map.stopSingular": "1 站",
      "map.stopPlural": "{n} 站",
      "map.transitFallbackNotice":
        "在 script.js 填入免费的 OneMap Cloudflare Worker 链接后，此处将实时显示地铁与巴士换乘步骤。",
      "map.transitApprox": "预估公共交通",
      "map.transitStartStep": "从 {origin} 出发",
      "map.transitStartMeta": "搭乘附近地铁或巴士前往武吉士地铁站（EW12 / DT14）",
      "map.transitFinalStep": "于武吉士地铁站（EW12 / DT14）D 出口下车",
      "map.transitFinalMeta": "经 DUO Galleria 有盖连道步行约 3 分钟直达安达仕酒店",
      "map.driveArrive": "抵达新加坡安达仕酒店（DUO 停车场 / 酒店正门）",
      "map.venuePill": "新加坡安达仕酒店 · 武吉士",
      "map.openMapsPill": "在地图中打开 ↗",
      "map.focusOverview": "全景",
      "map.focusVenue": "安达仕大堂",
      "map.focusMrt": "武吉士地铁站",
      "map.focusParking": "停车场入口",
      "map.legendWalk": "有盖地铁连道",
      "map.legendDrive": "驾车入口",
      "map.pinVenue": "新加坡安达仕酒店",
      "map.pinVenueDesc":
        "5 Fraser Street, Singapore 189354 · 酒店正门落客区。乘电梯至 3楼 即可抵达迎宾区与 The Glasshouse。",
      "map.pinMrt": "武吉士地铁站 (D 出口)",
      "map.pinMrtDesc":
        "东西线 EW12 / 市区线 DT14 · 由 D 出口经 DUO Galleria 有盖地下通道直达酒店（步行约 3 分钟）。",
      "map.pinParking": "DUO 地下停车场",
      "map.pinParkingDesc":
        "沿 Fraser Street 驶入第二个地下停车场入口，停好车后可直接乘电梯前往安达仕酒店大堂。",
      "map.pinHospital": "莱佛士医院路口",
      "map.pinHospitalDesc":
        "位于桥北路（North Bridge Rd）的显著地标 —— 在此转角左转驶入 Fraser Street 前往 DUO 停车场。",
      "venue.eyebrow": "如何抵达",
      "venue.name": "<strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>",
      "venue.mrtTitle": "乘搭地铁（MRT）",
      "venue.mrtDesc":
        "搭乘地铁至武吉士站（Bugis MRT，EW12 / DT14）由 D 出口出站，沿 DUO Galleria 室内有盖通道即可直达<strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>。",
      "venue.carTitle": "自驾与停车",
      "venue.carDesc":
        "沿桥北路（North Bridge Road）行至莱佛士医院（Raffles Hospital）转角处转入 Fraser Street，继续前行并由第二个地下入口驶入 DUO 停车场，电梯可直达酒店大堂。",
      "venue.grabTitle": "德士或 Grab",
      "venue.grabPrefix": "请于<strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>正门大堂下车，地址：",
      "venue.openMaps": "在 Google 地图中打开",
      "transit.eyebrow": "公共交通指引",
      "transit.title": "从武吉士地铁站（Bugis MRT）前往酒店",
      "transit.minUnit": "分钟",
      "transit.meta": "全程有盖通道 · 无需换乘",
      "transit.step1Title": "武吉士地铁站",
      "transit.step1Desc": "乘搭地铁于武吉士站下车，依指示牌前往 D 出口。",
      "transit.step1Foot": "东西线（绿线） · 市区线（蓝线）",
      "transit.conn1Pill": "D 出口 · 1 分钟",
      "transit.conn1Sub": "前往 DUO Galleria",
      "transit.step2Badge": "B3 地下连道",
      "transit.step2Title": "DUO Galleria",
      "transit.step2Desc": "沿有盖冷气地下通道直行，跟随安达仕酒店指示牌前进。",
      "transit.step2Foot": "全程有盖 · 风雨无阻",
      "transit.conn2Pill": "步行约 2 分钟",
      "transit.conn2Sub": "电梯直达酒店",
      "transit.step3Badge": "3 楼",
      "transit.step3Title": "<strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>",
      "transit.step3Desc": "乘搭电梯至 3 楼，即可抵达迎宾区与 The Glasshouse 宴会厅。",
      "transit.step3Foot": "3楼迎宾区 · The Glasshouse",
      "gallery.eyebrow": "婚纱与求婚纪实",
      "gallery.title": "甜蜜瞬间",
      "gallery.subtitle": "从日出求婚到雪山草甸，记录我们走向彼此的瞬间。点击任意照片全屏欣赏。",
      "gallery.cap0": "向你奔赴",
      "gallery.cap1": "雪山欢笑",
      "gallery.cap2": "日出求婚",
      "gallery.cap3": "执子之手",
      "gallery.cap4": "她说好",
      "gallery.cap5": "欢笑与山风",
      "gallery.cap6": "高原光影",
      "gallery.cap7": "灿烂瞬间",
      "gallery.cap8": "日照金山",
      "gallery.cap9": "金色余晖",
      "gallery.cap10": "风吹白纱",
      "gallery.viewAlbum": "查看完整相册（29 张）",
      "gallery.hideAlbum": "收起相册",
      "gallery.cap11": "雪山静谧时刻",
      "gallery.cap12": "共绘下一段旅程",
      "gallery.cap13": "车窗边的欢笑",
      "gallery.cap14": "晴空欢笑",
      "gallery.cap15": "暮色提灯",
      "gallery.cap16": "远望雪峰",
      "gallery.cap17": "张开双臂拥抱雪山",
      "gallery.cap18": "车顶牵手望远方",
      "gallery.cap19": "暮色背靠背",
      "gallery.cap20": "奔赴彼此",
      "gallery.cap21": "白纱与骏马",
      "gallery.cap22": "雪山草甸相望",
      "gallery.cap23": "策马奔向雪山",
      "gallery.cap24": "晴空时尚大片",
      "gallery.cap25": "高原定格",
      "gallery.cap26": "草甸奔跑",
      "gallery.cap27": "雪山下的飞扬头纱",
      "gallery.cap28": "溪畔相视而笑",
      "gallery.view": "放大",
      "cd.days": "天",
      "cd.hours": "小时",
      "cd.mins": "分钟",
      "cd.secs": "秒",
      "cd.today": "今天就是大喜之日！期待与您一同庆祝。",
      "games.eyebrow": "宾客互动",
      "games.title": "午宴前的小互动",
      "games.subtitle": "参与实时趣味投票，测测您有多了解 Seah Yi & Charlene。",
      "poll.eyebrow": "实时趣味投票",
      "poll.title": "谁更有可能……",
      "poll.desc": "点击您的选择，立即查看所有宾客的实时投票结果。",
      "trivia.eyebrow": "五题小测验",
      "trivia.title": "您有多了解我们？",
      "trivia.desc": "猜猜关于 Seah Yi & Charlene 的趣事，看看您能得几分！",
      "games.chibiCaption": "Seah Yi & Charlene · 2027年6月12日，新加坡安达仕酒店（Andaz by Hyatt）不见不散",
      "games.chibiTab": "Q版纪念画",
      "dock.rsvpSub": "3月12日前回复",
      "dock.wishesSub": "送上祝福",
      "dock.schedSub": "11:00 – 15:30",
      "dock.seatSub": "安达仕 3楼",
      "dock.faqSub": "停车与须知",
      "welcome.parents": "男方父母：<strong>谢德顺、陈雪珠</strong><br/>与<br/>女方父母：<strong>黄嬿慈</strong><br/>诚挚邀请您莅临 <strong>谢诣 &amp; 陈思伶</strong> 的婚礼午宴<br/>共同分享见证这份幸福与喜悦",
      "schedule.lunar": "12.06.2027 · 农历丁未年五月初八 星期六",
      "itinerary.rom": "证婚仪式",
      "itinerary.romSub": "ROM Ceremony",
      "itinerary.tea": "敬茶",
      "itinerary.teaSub": "Tea Ceremony",
      "itinerary.cocktail": "婚宴前迎宾",
      "itinerary.cocktailSub": "Cocktail Reception",
      "itinerary.lunch": "午宴",
      "itinerary.lunchSub": "The Glasshouse",
      "faq.eyebrow": "宾客须知",
      "faq.title": "温馨提示",
      "faq.subtitle": "关于 2027年6月12日 婚礼当天的常见问题与贴心提醒。",
      "faq.q1": "回复出席（RSVP）的截止日期是什么时候？",
      "faq.a1":
        "敬请于 2027年3月12日 前完成出席回复，以便我们与酒店确认最终人数、座位及餐食安排。",
      "faq.q2": "我可以携带伴侣或家人出席吗？",
      "faq.a2":
        "非常欢迎携带您的配偶或伴侣一同出席！请在填写出席回复时附上伴侣的姓名与饮食需求，方便我们为您妥善安排。",
      "faq.q3": "驾车前往可以在哪里停车？",
      "faq.a3a":
        "酒店旁 DUO 大厦设有地下停车场。请沿桥北路（North Bridge Road）驶至莱佛士医院转角处转入 Fraser Street，继续直行并从第二个地下停车场入口进入，电梯可直达<strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>大堂。",
      "faq.a3b": "婚礼当天可向 3楼 接待处咨询免费停车券相关安排。",
      "faq.q4": "乘搭地铁或 Grab 怎么去最方便？",
      "faq.a4a":
        "地铁（MRT）：乘搭东西线（EW12）或市区线（DT14）至武吉士站（Bugis MRT），从 D 出口经 DUO Galleria 室内有盖连道直达<strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>，风雨无阻。",
      "faq.a4bPrefix": "德士 / Grab：请将下车点设为<strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>，地址：",
      "faq.q5": "婚礼着装要求是什么？",
      "faq.a5":
        "正式礼服（Formal Attire）。The Glasshouse 室内冷气较足，建议准备一件轻便披肩或外套。",
      "faq.q6": "可以安排素食、清真或过敏餐食吗？",
      "faq.a6":
        "当然可以！请在下方出席回复中注明您的饮食需求（如素食、清真/无猪肉无猪油，或海鲜等食物过敏），我们将提前请<strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>厨师团队为您单独准备。",
      "faq.q7": "如果有其他问题可以联系谁？",
      "faq.a7": "如行程有变动或对婚礼有任何疑问，欢迎随时直接联系 Seah Yi 或 Charlene。",
      "rsvp.eyebrow": "请于 2027年3月12日 前回复",
      "rsvp.title": "出席回复 · RSVP",
      "rsvp.subtitle": "期待于 2027年6月12日（星期六）在<strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>与您相聚。",
      "rsvp.firstName": "名字",
      "rsvp.firstNamePh": "例如：伟林",
      "rsvp.lastName": "姓氏",
      "rsvp.lastNamePh": "例如：陈",
      "rsvp.contact": "联系电话或电邮",
      "rsvp.contactOpt": "（用于接收婚礼通知）",
      "rsvp.contactPh": "+65 9123 4567 或 you@example.com",
      "rsvp.attendingQ": "请问您能否莅临？",
      "rsvp.acceptTitle": "欣然赴约",
      "rsvp.acceptSub": "期待一同庆祝",
      "rsvp.declineTitle": "遗憾缺席",
      "rsvp.declineSub": "送上遥远的祝福",
      "nav.admin": "新人座位管理",
      "rsvp.plusOneQ": "是否携伴侣、家人或亲友一同出席？",
      "rsvp.justMe": "仅我一人",
      "rsvp.oneGuest": "1 位宾客",
      "rsvp.withParty": "携伴侣 / 家人同行",
      "rsvp.partySub": "合并登记方便安排同桌",
      "rsvp.groupName": "家庭 / 同行组别名称",
      "rsvp.groupNamePh": "例如：陈氏一家 或 大学好友",
      "rsvp.partyMembersTitle": "同行宾客名单",
      "rsvp.addGuestBtn": "+ 添加宾客",
      "rsvp.memberNamePh": "请输入同行宾客姓名",
      "rsvp.yourDietary": "您的饮食需求",
      "rsvp.noteLabel": "备注与过敏说明",
      "rsvp.noteLabelDecline": "给新人的留言",
      "rsvp.optional": "（选填）",
      "rsvp.notePh": "如有特别过敏源或座位需求，请在此注明...",
      "rsvp.notePhDecline": "给 Seah Yi & Charlene 留下一句祝福或问候...",
      "rsvp.submit": "提交出席回复",
      "rsvp.saveDay": "保存婚礼日程 (.ics)",
      "rsvp.updateBtn": "修改回复",
      "rsvp.errName": "请填写您的名字与姓氏。",
      "rsvp.errSide": "请选择您是男方或女方亲友。",
      "rsvp.errPartner": "请至少填写一位同行宾客的姓名（或选择“仅我一人”）。",
      "rsvp.sideLabel": "受邀方（男方 / 女方）",
      "rsvp.sidePh": "请选择男方或女方亲友...",
      "rsvp.sideGroom": "男方亲友（Seah Yi）",
      "rsvp.sideBride": "女方亲友（Charlene）",
      "rsvp.sideBoth": "双方共同好友（Seah Yi & Charlene）",
      "rsvp.confirmYesTitle": "期待与您相见，{name}！",
      "rsvp.confirmYesSub": "已记录您于 2027年6月12日 新加坡安达仕酒店（Andaz by Hyatt）的出席回复。",
      "rsvp.confirmNoTitle": "感谢您的回复，{name}",
      "rsvp.confirmNoSub": "很遗憾您无法到场，由衷感谢您的温暖祝福。",
      "rsvp.summaryGuest": "主要宾客",
      "rsvp.summaryGroup": "同行组别",
      "rsvp.summaryResp": "出席状态",
      "rsvp.summaryParty": "同行宾客",
      "rsvp.summaryDiet": "饮食需求",
      "rsvp.summaryNote": "备注",
      "diet.none": "无特别忌口",
      "diet.veg": "素食（Vegetarian）",
      "diet.halal": "清真 / 无猪肉无猪油（Halal / No Pork, No Lard）",
      "diet.seafood": "海鲜过敏（Seafood Allergy）",
      "diet.kids": "儿童餐 / 婴儿座椅",
      "diet.allergy": "食物过敏（请说明）",
      "diet.other": "特别饮食 / 其他（请说明）",
      "diet.allergyPh": "对什么过敏？（例如：花生、贝类、乳制品、酒精）",
      "diet.otherPh": "请说明特别饮食需求（例如：纯素、无麸质、不吃牛肉）",
      "rsvp.errDietDetail": "请说明具体的过敏源或特别饮食需求。",
      "wishes.eyebrow": "线上祝福册",
      "wishes.title": "新人祝福墙",
      "wishes.subtitle":
        "写下对 Seah Yi & Charlene 的祝福或回忆。您可以署上姓名，也可以随时开启匿名发送。",
      "wishes.composerTitle": "写下您的祝福",
      "wishes.composerSub": "一句温暖的话语，都是给新人最珍贵的礼物。",
      "wishes.anonTitle": "匿名发送",
      "wishes.anonHint": "默认关闭 —— 开启即可隐藏您的姓名",
      "wishes.nameLabel": "您的姓名",
      "wishes.namePh": "例如：大卫叔叔 & 美玲阿姨",
      "wishes.msgLabel": "祝福留言",
      "wishes.msgPh": "祝 Seah Yi & Charlene 永结同心、百年好合、幸福美满...",
      "wishes.submit": "送上祝福",
      "wishes.wallHeading": "宾客祝福墙",
      "wishes.countSingular": "1 条祝福",
      "wishes.countPlural": "{n} 条祝福",
      "wishes.anonymous": "匿名好友",
      "wishes.errEmpty": "请先写下您的祝福内容再提交。",
      "wishes.posted": "您的祝福已展示在祝福墙上！",
      "wishes.justNow": "刚刚",
      "env.top": "婚礼喜帖 · 敬启",
      "env.cardSub": "诚挚邀请您见证我们的幸福",
      "env.hint": "轻触火漆印章开启请柬",
      "env.skip": "跳过",
      "wishes.photoLabel": "附上一张照片",
      "wishes.photoOpt": "（选填）",
      "wishes.photoCta": "上传合影或婚礼现场自拍",
      "wishes.photoSub": "选填 · 自动裁切装裱",
      "wishes.photoRemove": "移除",
      "wishes.filterAll": "全部",
      "wishes.filterPhotos": "含照片",
      "wishes.filterNotes": "文字",
      "wishes.close": "关闭",
      "wishes.emptyAll": "成为第一位为新人送上温暖祝福或照片的宾客吧。",
      "wishes.emptyFilter": "此分类下暂无祝福留言。",
      "footer.meta": "Seah Yi & Charlene · 2027年6月12日 · <strong>新加坡安达仕酒店（Andaz by Hyatt）</strong>",
    },
  };

  let currentLang = "en";
  try {
    const savedLang = localStorage.getItem("seahyi_charlene_lang");
    if (savedLang === "en" || savedLang === "zh") currentLang = savedLang;
  } catch (e) {
    // ignore
  }

  function t(key) {
    return (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) || TRANSLATIONS.en[key] || key;
  }

  function applyLanguage(lang) {
    currentLang = lang === "zh" ? "zh" : "en";
    document.documentElement.lang = currentLang === "zh" ? "zh-SG" : "en";
    document.title = t("pageTitle");

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-html");
      if (key) el.innerHTML = t(key);
    });
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll(".js-lang-btn").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === currentLang));
    });

    try {
      localStorage.setItem("seahyi_charlene_lang", currentLang);
    } catch (e) {
      // ignore
    }

    // Refresh dynamic components in new language
    refreshMapLanguage();
    renderWishes();
    if (typeof renderCouplePoll === "function") renderCouplePoll();
    if (typeof renderCoupleTrivia === "function") renderCoupleTrivia();
    if (lastSavedRsvp && !rsvpConfirmation.hidden) {
      showConfirmation(lastSavedRsvp);
    }
  }

  document.querySelectorAll(".js-lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const nextLang = btn.getAttribute("data-lang");
      applyLanguage(nextLang);
      trackVercelEvent("lang_switch", { lang: nextLang });
    });
  });

  // --------------------------------------------------------------------------
  // 2. Live Countdown (Saturday, 12 June 2027, 11:00 AM SGT / UTC+8)
  // --------------------------------------------------------------------------
  const weddingTimestamp = new Date("2027-06-12T11:00:00+08:00").getTime();
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");
  const cdSecs = document.getElementById("cd-secs");

  function pad(num) {
    return String(num).padStart(2, "0");
  }

  const countdownEl = document.getElementById("countdown");
  function updateCountdown() {
    const diff = weddingTimestamp - Date.now();
    if (diff <= 0) {
      if (countdownEl && !countdownEl.dataset.flipped) {
        countdownEl.dataset.flipped = "1";
        countdownEl.innerHTML =
          '<div class="countdown-today">' +
          '<span data-i18n="cd.today">' + t("cd.today") + "</span>" +
          '<a href="seat.html" class="btn btn--primary" data-i18n="nav.seat">' + t("nav.seat") + "</a>" +
          "</div>";
      }
      return;
    }
    if (cdDays) cdDays.textContent = String(Math.floor(diff / (1000 * 60 * 60 * 24)));
    if (cdHours) cdHours.textContent = pad(Math.floor((diff / (1000 * 60 * 60)) % 24));
    if (cdMins) cdMins.textContent = pad(Math.floor((diff / (1000 * 60)) % 60));
    if (cdSecs) cdSecs.textContent = pad(Math.floor((diff / 1000) % 60));
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --------------------------------------------------------------------------
  // 3. Sticky Header, Active Nav Highlight & Mobile Drawer
  // --------------------------------------------------------------------------
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");
  const desktopNavLinks = document.querySelectorAll(".nav-link");
  const trackedSections = document.querySelectorAll("section[id]");

  function handleScrollHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 18);
  }
  window.addEventListener("scroll", handleScrollHeader, { passive: true });
  handleScrollHeader();

  function setDrawerState(open) {
    navToggle.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileDrawer.classList.toggle("is-open", open);
  }

  navToggle.addEventListener("click", function () {
    setDrawerState(navToggle.getAttribute("aria-expanded") !== "true");
  });

  mobileNavLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      setDrawerState(false);
    });
  });

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            desktopNavLinks.forEach(function (link) {
              link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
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
  // 4. Scroll Reveal Animations (never leaves skipped sections hidden)
  // --------------------------------------------------------------------------
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  function revealAboveOrInView() {
    const thresholdY = window.innerHeight + 40;
    revealEls.forEach(function (el) {
      if (el.classList.contains("is-visible")) return;
      if (el.getBoundingClientRect().top <= thresholdY) {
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
  // 5. Dual Interactive Venue Map (Leaflet 2D Stationery + MapLibre GL 3D City)
  // --------------------------------------------------------------------------
  const LANDMARKS = {
    venue: {
      lat: 1.29945,
      lng: 103.85835,
      type: "venue",
      titleKey: "map.pinVenue",
      descKey: "map.pinVenueDesc",
    },
    mrt: {
      lat: 1.30042,
      lng: 103.85635,
      type: "mrt",
      titleKey: "map.pinMrt",
      descKey: "map.pinMrtDesc",
    },
    parking: {
      lat: 1.29995,
      lng: 103.85818,
      type: "parking",
      titleKey: "map.pinParking",
      descKey: "map.pinParkingDesc",
    },
    hospital: {
      lat: 1.30118,
      lng: 103.85728,
      type: "landmark",
      titleKey: "map.pinHospital",
      descKey: "map.pinHospitalDesc",
    },
  };

  // Sheltered walking linkway (Bugis MRT Exit D -> DUO Galleria -> Andaz)
  const WALK_ROUTE = [
    [1.30042, 103.85635],
    [1.30018, 103.85722],
    [1.29968, 103.85792],
    [1.29945, 103.85835],
  ];

  // Car park approach (North Bridge Rd near Raffles Hospital -> Fraser St -> DUO Car Park)
  const DRIVE_ROUTE = [
    [1.30118, 103.85728],
    [1.30075, 103.85742],
    [1.29995, 103.85818],
  ];

  const maplibreContainer = document.getElementById("maplibre-map");
  const mapStageEl = maplibreContainer ? maplibreContainer.closest(".map-stage") : null;
  const mapDirectionsBox = document.getElementById("map-directions-box");
  const mapDirectionsForm = document.getElementById("map-directions-form");
  const mapPostalInput = document.getElementById("map-postal-input");
  const mapSuggestionsEl = document.getElementById("map-suggestions");
  const mapRouteOverlay = document.getElementById("map-route-overlay");
  const routeStatusEl = document.getElementById("route-status");
  const routeOptionsEl = document.getElementById("route-options");
  const routeSelectedBar = document.getElementById("route-selected-bar");
  const routeSelectedSummary = document.getElementById("route-selected-summary");
  const routeClearBtn = document.getElementById("route-clear-btn");
  const routeOriginLabel = document.getElementById("route-origin-label");
  const routeStepsEl = document.getElementById("route-steps");
  const routeGmapsLink = document.getElementById("route-gmaps-link");
  const routeTabButtons = document.querySelectorAll(".js-route-mode");

  const DEST_QUERY = "Andaz Singapore, 5 Fraser Street, Singapore 189354";

  // Curated Singapore postal directory (used for instant prefix auto-fill when no Google Maps key is set)
  const SG_POSTAL_DIRECTORY = [
    { postal: "238801", label: "2 ORCHARD TURN, ION ORCHARD, SINGAPORE 238801", area: "Orchard", lat: 1.30402, lng: 103.83197 },
    { postal: "542316", label: "316B ANCHORVALE LINK, SINGAPORE 542316", area: "Sengkang", lat: 1.39175, lng: 103.88862 },
    { postal: "542317", label: "317B ANCHORVALE ROAD, SINGAPORE 542317", area: "Sengkang", lat: 1.39242, lng: 103.88918 },
    { postal: "542318", label: "318B ANCHORVALE LINK, SINGAPORE 542318", area: "Sengkang", lat: 1.39315, lng: 103.88958 },
    { postal: "542350", label: "350B ANCHORVALE ROAD, SINGAPORE 542350", area: "Sengkang", lat: 1.39512, lng: 103.88672 },
    { postal: "542301", label: "301B ANCHORVALE DRIVE, ANCHORVALE COURT, SINGAPORE 542301", area: "Sengkang", lat: 1.38764, lng: 103.89012 },
    { postal: "545078", label: "COMPASS ONE, 1 SENGKANG SQUARE, SINGAPORE 545078", area: "Sengkang MRT", lat: 1.39244, lng: 103.89541 },
    { postal: "828868", label: "WATERWAY POINT, 83 PUNGGOL CENTRAL, SINGAPORE 828868", area: "Punggol MRT", lat: 1.40668, lng: 103.90223 },
    { postal: "238801", label: "ION ORCHARD, 2 ORCHARD TURN, SINGAPORE 238801", area: "Orchard", lat: 1.30402, lng: 103.83197 },
    { postal: "238859", label: "313@SOMERSET, 313 ORCHARD ROAD, SINGAPORE 238859", area: "Somerset", lat: 1.30097, lng: 103.83842 },
    { postal: "018956", label: "MARINA BAY SANDS, 10 BAYFRONT AVENUE, SINGAPORE 018956", area: "Bayfront", lat: 1.28341, lng: 103.86071 },
    { postal: "048619", label: "ONE RAFFLES PLACE, 1 RAFFLES PLACE, SINGAPORE 048619", area: "Raffles Place", lat: 1.28436, lng: 103.85155 },
    { postal: "078881", label: "TANJONG PAGAR CENTRE, 1 WALLICH STREET, SINGAPORE 078881", area: "Tanjong Pagar", lat: 1.27688, lng: 103.84583 },
    { postal: "098585", label: "VIVOCITY, 1 HARBOURFRONT WALK, SINGAPORE 098585", area: "HarbourFront", lat: 1.26441, lng: 103.82226 },
    { postal: "129588", label: "THE CLEMENTI MALL, 3155 COMMONWEALTH AVE WEST, SINGAPORE 129588", area: "Clementi", lat: 1.31495, lng: 103.76432 },
    { postal: "168732", label: "TIONG BAHRU PLAZA, 302 TIONG BAHRU ROAD, SINGAPORE 168732", area: "Tiong Bahru", lat: 1.28647, lng: 103.82707 },
    { postal: "188021", label: "BUGIS JUNCTION, 200 VICTORIA STREET, SINGAPORE 188021", area: "Bugis", lat: 1.29944, lng: 103.85549 },
    { postal: "277675", label: "HOLLAND VILLAGE, 211 HOLLAND AVENUE, SINGAPORE 277675", area: "Holland Village", lat: 1.31144, lng: 103.79619 },
    { postal: "307683", label: "VELOCITY @ NOVENA SQUARE, 238 THOMSON ROAD, SINGAPORE 307683", area: "Novena", lat: 1.31995, lng: 103.84395 },
    { postal: "310530", label: "HDB HUB, 480 LORONG 6 TOA PAYOH, SINGAPORE 310530", area: "Toa Payoh", lat: 1.33235, lng: 103.84826 },
    { postal: "409051", label: "PAYA LEBAR QUARTER, 10 PAYA LEBAR ROAD, SINGAPORE 409051", area: "Paya Lebar", lat: 1.31755, lng: 103.89262 },
    { postal: "467360", label: "BEDOK MALL, 311 NEW UPPER CHANGI ROAD, SINGAPORE 467360", area: "Bedok", lat: 1.32476, lng: 103.92997 },
    { postal: "529510", label: "TAMPINES MALL, 4 TAMPINES CENTRAL 5, SINGAPORE 529510", area: "Tampines", lat: 1.35252, lng: 103.94462 },
    { postal: "556083", label: "NEX, 23 SERANGOON CENTRAL, SINGAPORE 556083", area: "Serangoon", lat: 1.35077, lng: 103.87212 },
    { postal: "569933", label: "AMK HUB, 53 ANG MO KIO AVENUE 3, SINGAPORE 569933", area: "Ang Mo Kio", lat: 1.36947, lng: 103.84846 },
    { postal: "579837", label: "JUNCTION 8, 9 BISHAN PLACE, SINGAPORE 579837", area: "Bishan", lat: 1.35055, lng: 103.84857 },
    { postal: "608549", label: "JEM, 50 JURONG GATEWAY ROAD, SINGAPORE 608549", area: "Jurong East", lat: 1.33315, lng: 103.74309 },
    { postal: "648886", label: "JURONG POINT, 1 JURONG WEST CENTRAL 2, SINGAPORE 648886", area: "Boon Lay", lat: 1.33971, lng: 103.70671 },
    { postal: "738099", label: "CAUSEWAY POINT, 1 WOODLANDS SQUARE, SINGAPORE 738099", area: "Woodlands", lat: 1.43605, lng: 103.78602 },
    { postal: "769098", label: "NORTHPOINT CITY, 930 YISHUN AVENUE 2, SINGAPORE 769098", area: "Yishun", lat: 1.42937, lng: 103.83592 },
    { postal: "819663", label: "JEWEL CHANGI AIRPORT, 78 AIRPORT BOULEVARD, SINGAPORE 819663", area: "Changi", lat: 1.36019, lng: 103.98975 },
  ];

  // Official Singapore MRT & LRT line colours
  const SG_MRT_LINES = {
    EW: { color: "#009645", text: "#ffffff" },
    CG: { color: "#009645", text: "#ffffff" },
    NS: { color: "#D42E12", text: "#ffffff" },
    NE: { color: "#9900AA", text: "#ffffff" },
    CC: { color: "#FA9E0D", text: "#232620" },
    CE: { color: "#FA9E0D", text: "#232620" },
    DT: { color: "#005EC4", text: "#ffffff" },
    TE: { color: "#9D5B25", text: "#ffffff" },
    BP: { color: "#748477", text: "#ffffff" },
    SK: { color: "#748477", text: "#ffffff" },
    SW: { color: "#748477", text: "#ffffff" },
    SE: { color: "#748477", text: "#ffffff" },
    PG: { color: "#748477", text: "#ffffff" },
    PW: { color: "#748477", text: "#ffffff" },
    PE: { color: "#748477", text: "#ffffff" },
    LRT: { color: "#748477", text: "#ffffff" },
  };

  let activeMapMode = "bright"; // "bright" (OpenFreeMap Bright default) | "satellite" (Esri aerial + road labels)
  let maplibreMap = null;
  let venueMarker = null;
  let originMarker = null;
  let maplibreReady = false;
  let vectorBaseLayerIds = [];
  let roadLabelLayers = [];
  let noisySymbolLayerIds = [];

  // Routing & Auto-Fill state
  let activeTravelMode = "transit"; // "transit" | "drive"
  let selectedOrigin = null; // { label, shortLabel, lat, lng, placeId }
  let currentSuggestions = [];
  let activeSuggestionIdx = -1;
  let suggestDebounceTimer = null;
  let suggestRequestSeq = 0;
  let routeRequestSeq = 0;
  let routeCache = {}; // { transit: { routes, selectedIdx, isFallback }, drive: { ... } }
  let pendingRouteDraw = null;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function decodeGooglePolyline(encoded) {
    if (!encoded) return [];
    const coords = [];
    let index = 0;
    let lat = 0;
    let lng = 0;
    while (index < encoded.length) {
      let result = 0;
      let shift = 0;
      let b;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlat = (result & 1) ? ~(result >> 1) : result >> 1;
      lat += dlat;

      result = 0;
      shift = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlng = (result & 1) ? ~(result >> 1) : result >> 1;
      lng += dlng;

      coords.push([lng / 1e5, lat / 1e5]);
    }
    return coords;
  }

  function parseGoogleDurationSeconds(durationStr) {
    if (typeof durationStr === "number") return durationStr;
    if (!durationStr) return 0;
    const match = String(durationStr).match(/^(\d+(?:\.\d+)?)s$/);
    return match ? Math.round(parseFloat(match[1])) : 0;
  }

  function formatDuration(seconds) {
    const totalMins = Math.max(1, Math.round((seconds || 0) / 60));
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    if (currentLang === "zh") {
      if (hrs > 0) return hrs + " 小时" + (mins > 0 ? " " + mins + " 分钟" : "");
      return totalMins + " 分钟";
    }
    if (hrs > 0) return hrs + " hr" + (mins > 0 ? " " + mins + " min" : "");
    return totalMins + " min";
  }

  function formatDistance(meters) {
    if (!meters || meters <= 0) return "";
    if (meters >= 1000) {
      const km = (meters / 1000).toFixed(1).replace(/\.0$/, "");
      return km + (currentLang === "zh" ? " 公里" : " km");
    }
    return Math.round(meters) + (currentLang === "zh" ? " 米" : " m");
  }

  function formatTransfers(count) {
    if (!count || count <= 0) return t("map.directTransit");
    if (count === 1) return t("map.transferSingular");
    return t("map.transferPlural").replace("{n}", String(count));
  }

  function formatStops(count) {
    if (!count || count <= 0) return "";
    if (count === 1) return t("map.stopSingular");
    return t("map.stopPlural").replace("{n}", String(count));
  }

  function haversineMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = function (deg) {
      return (deg * Math.PI) / 180;
    };
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function detectSgMrtBadge(lineName, shortName, colorHex) {
    const shortUpper = (shortName || "").trim().toUpperCase();
    const fullLower = (lineName || "").toLowerCase();
    let code = shortUpper;

    if (!SG_MRT_LINES[code]) {
      if (fullLower.indexOf("east west") !== -1 || fullLower.indexOf("east-west") !== -1) code = "EW";
      else if (fullLower.indexOf("north south") !== -1 || fullLower.indexOf("north-south") !== -1) code = "NS";
      else if (fullLower.indexOf("north east") !== -1 || fullLower.indexOf("north-east") !== -1) code = "NE";
      else if (fullLower.indexOf("circle") !== -1) code = "CC";
      else if (fullLower.indexOf("downtown") !== -1) code = "DT";
      else if (fullLower.indexOf("thomson") !== -1) code = "TE";
      else if (fullLower.indexOf("sengkang") !== -1) code = "SK";
      else if (fullLower.indexOf("punggol") !== -1) code = "PG";
      else if (fullLower.indexOf("bukit panjang") !== -1) code = "BP";
      else if (fullLower.indexOf("lrt") !== -1) code = "LRT";
    }

    if (SG_MRT_LINES[code]) {
      return {
        code: code,
        bg: SG_MRT_LINES[code].color,
        fg: SG_MRT_LINES[code].text,
      };
    }

    return {
      code: (shortUpper || "MRT").slice(0, 4),
      bg: colorHex || "#3a4430",
      fg: "#ffffff",
    };
  }

  function buildVenuePinHtml() {
    return (
      '<div class="venue-pin" aria-label="Andaz by Hyatt">' +
      '<span class="venue-pin__glow"></span>' +
      '<span class="venue-pin__ping"></span>' +
      '<span class="venue-pin__ping venue-pin__ping--b"></span>' +
      '<span class="venue-pin__ping venue-pin__ping--c"></span>' +
      '<svg class="venue-pin__svg" viewBox="0 0 52 72" width="52" height="72" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      "<defs>" +
      '<linearGradient id="sc-pin-body" x1="26" y1="3.2" x2="26" y2="68.6" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0" stop-color="#ffffff"></stop>' +
      '<stop offset="0.58" stop-color="#fcfaf6"></stop>' +
      '<stop offset="1" stop-color="#f0e9dd"></stop>' +
      "</linearGradient>" +
      "</defs>" +
      '<path d="M26 3.2 C14.6 3.2 5.4 12.6 5.4 24.2 C5.4 38.6 26 68.6 26 68.6 C26 68.6 46.6 38.6 46.6 24.2 C46.6 12.6 37.4 3.2 26 3.2 Z" fill="url(#sc-pin-body)" stroke="rgb(176,136,60)" stroke-width="2.1" stroke-linejoin="round"></path>' +
      '<path d="M26 3.2 C14.6 3.2 5.4 12.6 5.4 24.2 C5.4 38.6 26 68.6 26 68.6 C26 68.6 46.6 38.6 46.6 24.2 C46.6 12.6 37.4 3.2 26 3.2 Z" transform="translate(26 24.2) scale(0.875) translate(-26 -24.2)" fill="none" stroke="rgb(176,136,60)" stroke-opacity="0.42" stroke-width="1.5" stroke-linejoin="round"></path>' +
      '<text x="26" y="29" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="14" font-weight="600" letter-spacing="0.4" fill="rgb(160,120,48)">S&amp;C</text>' +
      "</svg>" +
      "</div>"
    );
  }

  function buildVenuePopupHtml() {
    return (
      '<div class="map-popup-title">' +
      t("map.pinVenue") +
      '</div><p class="map-popup-desc">' +
      t("map.pinVenueDesc") +
      "</p>"
    );
  }

  function getOverviewCamera(mode) {
    const isSat = (mode || activeMapMode) === "satellite";
    const isNarrow = maplibreContainer && maplibreContainer.clientWidth < 520;
    return {
      center: [LANDMARKS.venue.lng, LANDMARKS.venue.lat],
      zoom: isNarrow ? 15.8 : isSat ? 16.8 : 16.4,
      pitch: 0,
      bearing: 0,
    };
  }

  function applyMapMode(mode, animateCamera) {
    activeMapMode = mode === "satellite" ? "satellite" : "bright";

    document.querySelectorAll(".js-map-mode").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-mode") === activeMapMode));
    });

    if (!maplibreMap || !maplibreReady) return;

    const isSat = activeMapMode === "satellite";

    if (maplibreMap.getLayer("satellite-basemap")) {
      maplibreMap.setLayoutProperty("satellite-basemap", "visibility", isSat ? "visible" : "none");
    }

    vectorBaseLayerIds.forEach(function (id) {
      try {
        maplibreMap.setLayoutProperty(id, "visibility", isSat ? "none" : "visible");
      } catch (e) {
        // ignore
      }
    });

    noisySymbolLayerIds.forEach(function (id) {
      try {
        maplibreMap.setLayoutProperty(id, "visibility", isSat ? "none" : "visible");
      } catch (e) {
        // ignore
      }
    });

    roadLabelLayers.forEach(function (item) {
      try {
        if (isSat) {
          maplibreMap.setPaintProperty(item.id, "text-color", "#ffffff");
          maplibreMap.setPaintProperty(item.id, "text-halo-color", "rgba(12, 16, 10, 0.9)");
          maplibreMap.setPaintProperty(item.id, "text-halo-width", 1.8);
        } else {
          maplibreMap.setPaintProperty(
            item.id,
            "text-color",
            item.textColor !== undefined ? item.textColor : "#3b4036"
          );
          maplibreMap.setPaintProperty(
            item.id,
            "text-halo-color",
            item.haloColor !== undefined ? item.haloColor : "rgba(255, 255, 255, 0.92)"
          );
          maplibreMap.setPaintProperty(
            item.id,
            "text-halo-width",
            item.haloWidth !== undefined ? item.haloWidth : 1.5
          );
        }
      } catch (e) {
        // ignore
      }
    });

    if (animateCamera && !selectedOrigin) {
      const cam = getOverviewCamera(activeMapMode);
      maplibreMap.easeTo({
        pitch: 0,
        bearing: 0,
        zoom: cam.zoom,
        duration: 420,
      });
    }
  }

  function clearMapRouteGraphics() {
    if (originMarker) {
      originMarker.remove();
      originMarker = null;
    }
    if (maplibreMap && maplibreReady && maplibreMap.getSource("active-route")) {
      maplibreMap.getSource("active-route").setData({
        type: "FeatureCollection",
        features: [],
      });
    }
  }

  function drawRouteOnMap(origin, segments) {
    if (!maplibreMap || !maplibreReady) {
      pendingRouteDraw = { origin: origin, segments: segments };
      return;
    }
    pendingRouteDraw = null;

    if (originMarker) {
      originMarker.remove();
      originMarker = null;
    }

    if (origin && typeof origin.lat === "number" && typeof origin.lng === "number") {
      const dot = document.createElement("div");
      dot.className = "origin-pin";
      dot.setAttribute("aria-label", origin.label || "Starting location");
      originMarker = new maplibregl.Marker({ element: dot, anchor: "center" })
        .setLngLat([origin.lng, origin.lat])
        .addTo(maplibreMap);
    }

    const features = [];
    const bounds = new maplibregl.LngLatBounds();
    bounds.extend([LANDMARKS.venue.lng, LANDMARKS.venue.lat]);
    if (origin && typeof origin.lat === "number") {
      bounds.extend([origin.lng, origin.lat]);
    }

    (segments || []).forEach(function (seg) {
      if (!seg.coords || seg.coords.length < 2) return;
      seg.coords.forEach(function (pt) {
        bounds.extend(pt);
      });
      features.push({
        type: "Feature",
        properties: {
          color: seg.color || "#b0883c",
          dashed: seg.dashed ? 1 : 0,
        },
        geometry: {
          type: "LineString",
          coordinates: seg.coords,
        },
      });
    });

    if (maplibreMap.getSource("active-route")) {
      maplibreMap.getSource("active-route").setData({
        type: "FeatureCollection",
        features: features,
      });
    }

    const isNarrow = maplibreContainer && maplibreContainer.clientWidth < 680;
    const pad = isNarrow
      ? { top: 260, right: 34, bottom: 56, left: 34 }
      : { top: 56, right: 68, bottom: 68, left: 400 };

    try {
      maplibreMap.fitBounds(bounds, {
        padding: pad,
        maxZoom: 15.8,
        duration: 650,
      });
    } catch (e) {
      // ignore bounds error
    }
  }

  function initMapLibreMap() {
    if (maplibreMap || !maplibreContainer) return;
    if (typeof maplibregl === "undefined") {
      maplibreContainer.innerHTML =
        '<div class="map-fallback-msg">Map is loading or unavailable. Click "Open in Maps" below for directions.</div>';
      return;
    }

    try {
      const cam = getOverviewCamera("bright");
      maplibreMap = new maplibregl.Map({
        container: "maplibre-map",
        style: "https://tiles.openfreemap.org/styles/bright",
        center: cam.center,
        zoom: cam.zoom,
        pitch: 0,
        bearing: 0,
        minPitch: 0,
        maxPitch: 0,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        attributionControl: false,
        antialias: false,
      });

      maplibreMap.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

      maplibreMap.on("load", function () {
        maplibreReady = true;

        const styleLayers = maplibreMap.getStyle().layers || [];
        let firstLabelId = null;

        styleLayers.forEach(function (layer) {
          const idLower = layer.id.toLowerCase();
          if (layer.type === "symbol") {
            const isCleanLabel =
              idLower.indexOf("road") !== -1 ||
              idLower.indexOf("street") !== -1 ||
              idLower.indexOf("highway") !== -1 ||
              idLower.indexOf("motorway") !== -1 ||
              idLower.indexOf("label_city") !== -1 ||
              idLower.indexOf("label_town") !== -1 ||
              idLower.indexOf("label_village") !== -1 ||
              idLower.indexOf("place") !== -1 ||
              idLower.indexOf("water") !== -1;

            if (isCleanLabel && idLower.indexOf("poi") === -1 && idLower.indexOf("transit") === -1) {
              if (!firstLabelId) firstLabelId = layer.id;
              const paint = layer.paint || {};
              roadLabelLayers.push({
                id: layer.id,
                textColor: paint["text-color"],
                haloColor: paint["text-halo-color"],
                haloWidth: paint["text-halo-width"],
              });
            } else {
              noisySymbolLayerIds.push(layer.id);
            }
          } else if (
            layer.type === "background" ||
            layer.type === "fill" ||
            layer.type === "line" ||
            layer.type === "fill-extrusion" ||
            layer.type === "hillshade"
          ) {
            vectorBaseLayerIds.push(layer.id);
          }
        });

        // Optional Esri World Imagery satellite layer (hidden by default; shown on Satellite toggle)
        maplibreMap.addSource("esri-satellite", {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          maxzoom: 19,
          attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics",
        });

        maplibreMap.addLayer(
          {
            id: "satellite-basemap",
            type: "raster",
            source: "esri-satellite",
            layout: {
              visibility: "none",
            },
            paint: {
              "raster-contrast": 0.05,
              "raster-saturation": -0.05,
            },
          },
          firstLabelId || undefined
        );

        // Active Drive / Public Transport route overlay source & layers (antique gold matching S&C pin)
        maplibreMap.addSource("active-route", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });

        maplibreMap.addLayer(
          {
            id: "active-route-shadow",
            type: "line",
            source: "active-route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#5c4316",
              "line-width": 10.5,
              "line-blur": 2,
              "line-opacity": 0.24,
            },
          },
          firstLabelId || undefined
        );

        maplibreMap.addLayer(
          {
            id: "active-route-casing",
            type: "line",
            source: "active-route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#fffdf8",
              "line-width": 7.6,
              "line-opacity": 0.98,
            },
          },
          firstLabelId || undefined
        );

        maplibreMap.addLayer(
          {
            id: "active-route-solid",
            type: "line",
            source: "active-route",
            filter: ["==", ["get", "dashed"], 0],
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": ["coalesce", ["get", "color"], "#b0883c"],
              "line-width": 4.6,
              "line-opacity": 1,
            },
          },
          firstLabelId || undefined
        );

        maplibreMap.addLayer(
          {
            id: "active-route-dashed",
            type: "line",
            source: "active-route",
            filter: ["==", ["get", "dashed"], 1],
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": ["coalesce", ["get", "color"], "#b0883c"],
              "line-width": 4,
              "line-dasharray": [2, 1.8],
              "line-opacity": 1,
            },
          },
          firstLabelId || undefined
        );

        // Single iconic cream-gold S&C teardrop pin centered cleanly on Andaz Singapore
        const pinWrap = document.createElement("div");
        pinWrap.innerHTML = buildVenuePinHtml();
        const popup = new maplibregl.Popup({ offset: 64, maxWidth: "255px" }).setHTML(
          buildVenuePopupHtml()
        );
        venueMarker = new maplibregl.Marker({
          element: pinWrap.firstElementChild,
          anchor: "bottom",
        })
          .setLngLat([LANDMARKS.venue.lng, LANDMARKS.venue.lat])
          .setPopup(popup)
          .addTo(maplibreMap);

        applyMapMode(activeMapMode, false);

        if (pendingRouteDraw) {
          drawRouteOnMap(pendingRouteDraw.origin, pendingRouteDraw.segments);
        }
      });

      maplibreMap.on("error", function () {
        // Keep graceful UX without throwing uncaught errors
      });
    } catch (err) {
      maplibreContainer.innerHTML =
        '<div class="map-fallback-msg">Interactive map unavailable in this browser. Click "Open in Maps" below for directions.</div>';
    }
  }

  // --------------------------------------------------------------------------
  // 5b. Postal Code Auto-Fill + Google Maps Drive & Public Transport Overlay
  // --------------------------------------------------------------------------
  function hideSuggestions() {
    clearTimeout(suggestDebounceTimer);
    suggestRequestSeq += 1;
    if (!mapSuggestionsEl) return;
    mapSuggestionsEl.hidden = true;
    mapSuggestionsEl.innerHTML = "";
    currentSuggestions = [];
    activeSuggestionIdx = -1;
    if (mapPostalInput) mapPostalInput.setAttribute("aria-expanded", "false");
  }

  function renderSuggestions(items, emptyMessage) {
    if (!mapSuggestionsEl) return;
    currentSuggestions = items || [];
    activeSuggestionIdx = -1;

    if (!currentSuggestions.length) {
      if (emptyMessage) {
        mapSuggestionsEl.innerHTML =
          '<li class="map-suggestion-empty">' + escapeHtml(emptyMessage) + "</li>";
        mapSuggestionsEl.hidden = false;
        if (mapPostalInput) mapPostalInput.setAttribute("aria-expanded", "true");
      } else {
        hideSuggestions();
      }
      return;
    }

    mapSuggestionsEl.innerHTML = currentSuggestions
      .map(function (item, idx) {
        return (
          '<li role="option" aria-selected="false">' +
          '<button type="button" class="map-suggestion-item" data-idx="' +
          idx +
          '">' +
          '<span class="map-suggestion-item__main">' +
          escapeHtml(item.label) +
          "</span>" +
          (item.sublabel
            ? '<span class="map-suggestion-item__sub">' + escapeHtml(item.sublabel) + "</span>"
            : "") +
          "</button></li>"
        );
      })
      .join("");

    mapSuggestionsEl.hidden = false;
    if (mapPostalInput) mapPostalInput.setAttribute("aria-expanded", "true");
  }

  function highlightSuggestion(idx) {
    if (!mapSuggestionsEl) return;
    const buttons = mapSuggestionsEl.querySelectorAll(".map-suggestion-item");
    buttons.forEach(function (btn, i) {
      const isAct = i === idx;
      btn.classList.toggle("is-active", isAct);
      if (btn.parentElement) btn.parentElement.setAttribute("aria-selected", String(isAct));
    });
  }

  function searchLocalSgDirectory(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const digits = q.replace(/\D/g, "");
    return SG_POSTAL_DIRECTORY.filter(function (entry) {
      if (digits.length >= 2 && entry.postal.indexOf(digits) === 0) return true;
      return (
        entry.label.toLowerCase().indexOf(q) !== -1 ||
        entry.area.toLowerCase().indexOf(q) !== -1
      );
    })
      .slice(0, 5)
      .map(function (entry) {
        return {
          label: entry.label,
          sublabel: entry.area + " · Singapore " + entry.postal,
          postal: entry.postal,
          lat: entry.lat,
          lng: entry.lng,
          source: "directory",
        };
      });
  }

  async function fetchGooglePlacesSuggestions(query) {
    const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
      },
      body: JSON.stringify({
        input: query,
        includedRegionCodes: ["sg"],
        locationBias: {
          circle: {
            center: { latitude: 1.3521, longitude: 103.8198 },
            radius: 30000,
          },
        },
        languageCode: currentLang === "zh" ? "zh-SG" : "en",
      }),
    });
    if (!res.ok) throw new Error("Google Places autocomplete error: " + res.status);
    const data = await res.json();
    const list = (data.suggestions || [])
      .filter(function (s) {
        return s && s.placePrediction;
      })
      .slice(0, 5)
      .map(function (s) {
        const p = s.placePrediction;
        const fullText = (p.text && p.text.text) || "";
        const mainText =
          (p.structuredFormat && p.structuredFormat.mainText && p.structuredFormat.mainText.text) ||
          fullText;
        const secondaryText =
          (p.structuredFormat &&
            p.structuredFormat.secondaryText &&
            p.structuredFormat.secondaryText.text) ||
          "";
        return {
          label: fullText.toUpperCase(),
          sublabel: secondaryText && fullText !== mainText ? secondaryText : "",
          placeId: p.placeId,
          source: "google",
        };
      });
    return list;
  }

  async function resolveGooglePlaceCoordinates(placeId, fallbackLabel) {
    const res = await fetch(
      "https://places.googleapis.com/v1/places/" + encodeURIComponent(placeId),
      {
        headers: {
          "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
          "X-Goog-FieldMask": "id,formattedAddress,location",
        },
      }
    );
    if (!res.ok) throw new Error("Google Place details error: " + res.status);
    const data = await res.json();
    return {
      label: (data.formattedAddress || fallbackLabel || "").toUpperCase(),
      lat: data.location && data.location.latitude,
      lng: data.location && data.location.longitude,
      placeId: placeId,
    };
  }

  async function fetchNominatimSuggestions(query) {
    const clean = query.trim();
    const q = /^\d{6}$/.test(clean) ? clean : clean;
    const url =
      "https://nominatim.openstreetmap.org/search?countrycodes=sg&format=json&addressdetails=1&limit=5&q=" +
      encodeURIComponent(q);
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const rows = await res.json();
    return (rows || []).map(function (row) {
      const addr = row.address || {};
      const parts = [
        addr.house_number,
        addr.road || addr.building || addr.mall || addr.amenity,
        addr.suburb || addr.neighbourhood,
        addr.postcode ? "SINGAPORE " + addr.postcode : "SINGAPORE",
      ].filter(Boolean);
      const label = (parts.length ? parts.join(" ") : row.display_name || clean).toUpperCase();
      return {
        label: label,
        sublabel: row.display_name || "",
        postal: addr.postcode || "",
        lat: parseFloat(row.lat),
        lng: parseFloat(row.lon),
        source: "nominatim",
      };
    });
  }

  async function fetchOneMapSuggestions(query) {
    const res = await fetch(
      ONEMAP_PROXY_URL + "/search?q=" + encodeURIComponent(query),
      { headers: { Accept: "application/json" } }
    );
    if (!res.ok) throw new Error("OneMap proxy search error: " + res.status);
    const data = await res.json();
    return (data.results || [])
      .filter(function (item) {
        return item && typeof item.lat === "number" && !isNaN(item.lat);
      })
      .slice(0, 5)
      .map(function (item) {
        return {
          label: item.label || "",
          sublabel: item.sublabel || "",
          postal: item.postal || "",
          lat: item.lat,
          lng: item.lng,
          source: "onemap",
        };
      });
  }

  async function handleAutocompleteInput() {
    if (!mapPostalInput) return;
    const query = mapPostalInput.value.trim();
    if (query.length < 2) {
      hideSuggestions();
      return;
    }

    const reqId = ++suggestRequestSeq;

    if (ONEMAP_PROXY_URL) {
      try {
        const oneMapItems = await fetchOneMapSuggestions(query);
        if (reqId !== suggestRequestSeq) return;
        renderSuggestions(oneMapItems, oneMapItems.length ? "" : t("map.noMatches"));
        return;
      } catch (err) {
        // Gracefully fall back if OneMap proxy is unreachable
      }
    }

    if (GOOGLE_PLACES_API_KEY) {
      try {
        const googleItems = await fetchGooglePlacesSuggestions(query);
        if (reqId !== suggestRequestSeq) return;
        renderSuggestions(googleItems, googleItems.length ? "" : t("map.noMatches"));
        return;
      } catch (err) {
        // Gracefully fall back if Google Places fails or key lacks Places API (New)
      }
    }

    // Immediate Singapore directory prefix matches (supports 4-digit prefixes like "5423")
    const localMatches = searchLocalSgDirectory(query);
    if (localMatches.length) {
      renderSuggestions(localMatches);
    }

    // Query live Nominatim for exact 6-digit Singapore postal codes or street/area searches
    if (/^\d{6}$/.test(query) || (!/^\d+$/.test(query) && query.length >= 3)) {
      try {
        const nomItems = await fetchNominatimSuggestions(query);
        if (reqId !== suggestRequestSeq) return;
        const merged = [];
        const seen = new Set();
        localMatches.concat(nomItems).forEach(function (item) {
          const key = (item.postal || item.label).slice(0, 32);
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(item);
          }
        });
        renderSuggestions(merged.slice(0, 5), merged.length ? "" : t("map.noMatches"));
      } catch (err) {
        if (reqId !== suggestRequestSeq) return;
        if (!localMatches.length) renderSuggestions([], t("map.noMatches"));
      }
    } else if (!localMatches.length && /^\d{3,5}$/.test(query)) {
      renderSuggestions([], t("map.noMatches"));
    }
  }

  function updateGoogleMapsDeepLink() {
    if (!routeGmapsLink) return;
    const dest = encodeURIComponent(DEST_QUERY);
    const modeParam = activeTravelMode === "drive" ? "driving" : "transit";
    let url =
      "https://www.google.com/maps/dir/?api=1&destination=" +
      dest +
      "&travelmode=" +
      modeParam;
    if (selectedOrigin) {
      const originQuery = selectedOrigin.postal
        ? "Singapore " + selectedOrigin.postal
        : selectedOrigin.label || selectedOrigin.lat + "," + selectedOrigin.lng;
      url += "&origin=" + encodeURIComponent(originQuery);
    }
    routeGmapsLink.href = url;
  }

  function setRouteOverlayStatus(message, isError) {
    if (!routeStatusEl) return;
    if (!message) {
      routeStatusEl.hidden = true;
      routeStatusEl.textContent = "";
      routeStatusEl.classList.remove("route-status--error");
      return;
    }
    routeStatusEl.textContent = message;
    routeStatusEl.classList.toggle("route-status--error", Boolean(isError));
    routeStatusEl.hidden = false;
  }

  function getWalkIconSvg() {
    return (
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="13" cy="4.5" r="2" fill="currentColor" />' +
      '<path d="M10.5 21l1.5-5.5 2.5 2.5V21M9 12.5l2.5-3.5 3 1.5 2.5-1.5M11.5 9l-1 6-3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />' +
      "</svg>"
    );
  }

  function getDriveIconSvg(modifier) {
    const mod = (modifier || "").toLowerCase();
    if (mod.indexOf("left") !== -1) {
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 20V9a3 3 0 0 0-3-3H6m0 0 4-4M6 6l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    if (mod.indexOf("right") !== -1) {
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 20V9a3 3 0 0 1 3-3h6m0 0-4-4m4 4-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    if (mod === "arrive") {
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s-6-5.2-6-10.5a6 6 0 1 1 12 0C18 15.8 12 21 12 21Z" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="10.5" r="2" fill="currentColor"/></svg>';
    }
    return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20V5m0 0-4 4m4-4 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  async function fetchGoogleRoutes(origin, mode) {
    const travelMode = mode === "drive" ? "DRIVE" : "TRANSIT";
    const body = {
      origin: {
        location: { latLng: { latitude: origin.lat, longitude: origin.lng } },
      },
      destination: {
        location: { latLng: { latitude: LANDMARKS.venue.lat, longitude: LANDMARKS.venue.lng } },
      },
      travelMode: travelMode,
      computeAlternativeRoutes: true,
      languageCode: currentLang === "zh" ? "zh-SG" : "en-SG",
      units: "METRIC",
    };
    if (travelMode === "DRIVE") {
      body.routingPreference = "TRAFFIC_AWARE";
    }

    const fieldMask = [
      "routes.duration",
      "routes.distanceMeters",
      "routes.description",
      "routes.routeLabels",
      "routes.polyline.encodedPolyline",
      "routes.legs.duration",
      "routes.legs.distanceMeters",
      "routes.legs.steps.distanceMeters",
      "routes.legs.steps.staticDuration",
      "routes.legs.steps.travelMode",
      "routes.legs.steps.polyline.encodedPolyline",
      "routes.legs.steps.navigationInstruction",
      "routes.legs.steps.transitDetails",
    ].join(",");

    const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": GOOGLE_ROUTES_API_KEY,
        "X-Goog-FieldMask": fieldMask,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("Google Routes API error: " + res.status);
    const data = await res.json();
    const rawRoutes = data.routes || [];
    if (!rawRoutes.length) throw new Error("No Google routes returned");

    const parsed = rawRoutes.slice(0, 3).map(function (r) {
      const leg = (r.legs && r.legs[0]) || {};
      const durationSec = parseGoogleDurationSeconds(r.duration || leg.duration);
      const distanceMeters = r.distanceMeters || leg.distanceMeters || 0;
      const rawSteps = leg.steps || [];
      let transitLegs = 0;
      const steps = [];
      const segments = [];

      rawSteps.forEach(function (st) {
        const stepMode = st.travelMode || travelMode;
        const stepDur = parseGoogleDurationSeconds(st.staticDuration);
        const stepDist = st.distanceMeters || 0;
        const stepCoords =
          st.polyline && st.polyline.encodedPolyline
            ? decodeGooglePolyline(st.polyline.encodedPolyline)
            : [];

        if (stepMode === "TRANSIT" && st.transitDetails) {
          transitLegs += 1;
          const td = st.transitDetails;
          const line = td.transitLine || {};
          const vehicleType = (line.vehicle && line.vehicle.type) || "";
          const isBus = vehicleType === "BUS" || vehicleType === "INTERCITY_BUS";
          const lineShort = line.nameShort || line.name || (isBus ? "BUS" : "MRT");
          const lineFull = line.name || lineShort;
          const arrivalStop =
            (td.stopDetails && td.stopDetails.arrivalStop && td.stopDetails.arrivalStop.name) ||
            "";
          const stopCount = td.stopCount || 0;

          if (isBus) {
            steps.push({
              kind: "bus",
              badgeText: lineShort,
              title:
                (currentLang === "zh" ? "巴士 " : "Bus ") +
                lineShort +
                (arrivalStop ? (currentLang === "zh" ? " 至 " : " to ") + arrivalStop : ""),
              meta: [formatStops(stopCount), formatDuration(stepDur)].filter(Boolean).join(" · "),
            });
            if (stepCoords.length >= 2) {
              segments.push({ coords: stepCoords, color: "#6c4f82", dashed: false });
            }
          } else {
            const mrt = detectSgMrtBadge(lineFull, lineShort, line.color);
            steps.push({
              kind: "mrt",
              badgeText: mrt.code,
              badgeBg: mrt.bg,
              badgeFg: mrt.fg,
              title:
                lineFull +
                (arrivalStop ? (currentLang === "zh" ? " 至 " : " to ") + arrivalStop : ""),
              meta: [formatStops(stopCount), formatDuration(stepDur)].filter(Boolean).join(" · "),
            });
            if (stepCoords.length >= 2) {
              segments.push({ coords: stepCoords, color: mrt.bg, dashed: false });
            }
          }
        } else if (stepMode === "WALK") {
          const instr =
            (st.navigationInstruction && st.navigationInstruction.instructions) ||
            (currentLang === "zh" ? "步行" : "Walk");
          steps.push({
            kind: "walk",
            title: instr,
            meta: [formatDistance(stepDist), formatDuration(stepDur)].filter(Boolean).join(" · "),
          });
          if (stepCoords.length >= 2) {
            segments.push({ coords: stepCoords, color: "#8a7a56", dashed: true });
          }
        } else {
          const instr =
            (st.navigationInstruction && st.navigationInstruction.instructions) ||
            (currentLang === "zh" ? "直行" : "Continue");
          const maneuver =
            (st.navigationInstruction && st.navigationInstruction.maneuver) || "";
          steps.push({
            kind: "drive",
            modifier: maneuver,
            title: instr,
            meta: [formatDistance(stepDist), formatDuration(stepDur)].filter(Boolean).join(" · "),
          });
        }
      });

      if (!segments.length && r.polyline && r.polyline.encodedPolyline) {
        segments.push({
          coords: decodeGooglePolyline(r.polyline.encodedPolyline),
          color: "#b0883c",
          dashed: false,
        });
      }

      return {
        durationSec: durationSec,
        distanceMeters: distanceMeters,
        transfers: Math.max(0, transitLegs - 1),
        description: r.description || "",
        steps: steps,
        segments: segments,
      };
    });

    // Tag fastest / fewest transfers cleanly like reference screenshot
    const minDuration = Math.min.apply(
      null,
      parsed.map(function (r) {
        return r.durationSec;
      })
    );
    const minTransfers = Math.min.apply(
      null,
      parsed.map(function (r) {
        return r.transfers;
      })
    );

    parsed.forEach(function (r, idx) {
      if (mode === "transit") {
        if (r.durationSec <= minDuration + 60) {
          r.badgeKey = "map.fastest";
        } else if (r.transfers === minTransfers) {
          r.badgeKey = "map.fewestTransfers";
        } else {
          r.badgeKey = "map.alternative";
        }
      } else {
        r.badgeKey = idx === 0 || r.durationSec <= minDuration + 60 ? "map.fastest" : "map.alternative";
      }
    });

    return { routes: parsed, selectedIdx: 0, isFallback: false };
  }

  function buildOsrmStepTitle(step) {
    const m = step.maneuver || {};
    const type = m.type || "";
    const mod = m.modifier || "";
    const road = step.name || "";

    if (type === "arrive") return t("map.driveArrive");
    if (type === "depart") {
      return road
        ? (currentLang === "zh" ? "出发并驶入 " : "Head onto ") + road
        : currentLang === "zh"
          ? "从起点出发"
          : "Depart from starting location";
    }
    if (type === "roundabout" || type === "rotary") {
      return road
        ? (currentLang === "zh" ? "经过环岛驶入 " : "At roundabout, exit onto ") + road
        : currentLang === "zh"
          ? "驶出环岛"
          : "Take the roundabout exit";
    }
    if (type === "merge") {
      return road
        ? (currentLang === "zh" ? "汇入 " : "Merge onto ") + road
        : currentLang === "zh"
          ? "汇入主路"
          : "Merge onto road";
    }
    if (type === "on ramp" || type === "off ramp") {
      return road
        ? (currentLang === "zh" ? "驶入匝道前往 " : "Take ramp toward ") + road
        : currentLang === "zh"
          ? "驶入匝道"
          : "Take the ramp";
    }

    const dirMapEn = {
      left: "Turn left",
      "slight left": "Keep left",
      "sharp left": "Sharp left",
      right: "Turn right",
      "slight right": "Keep right",
      "sharp right": "Sharp right",
      uturn: "Make a U-turn",
      straight: "Continue straight",
    };
    const dirMapZh = {
      left: "左转",
      "slight left": "靠左行驶",
      "sharp left": "急左转",
      right: "右转",
      "slight right": "靠右行驶",
      "sharp right": "急右转",
      uturn: "掉头",
      straight: "直行",
    };
    const verb =
      currentLang === "zh"
        ? dirMapZh[mod] || "继续前行"
        : dirMapEn[mod] || "Continue";
    if (!road) return verb;
    return currentLang === "zh" ? verb + "进入 " + road : verb + " onto " + road;
  }

  async function fetchOsrmDriveRoutes(origin) {
    const url =
      "https://router.project-osrm.org/route/v1/driving/" +
      origin.lng +
      "," +
      origin.lat +
      ";" +
      LANDMARKS.venue.lng +
      "," +
      LANDMARKS.venue.lat +
      "?overview=full&geometries=geojson&steps=true&alternatives=true";

    const res = await fetch(url);
    if (!res.ok) throw new Error("OSRM error: " + res.status);
    const data = await res.json();
    if (!data.routes || !data.routes.length) throw new Error("No OSRM route");

    const routes = data.routes.slice(0, 3).map(function (r, idx) {
      const leg = (r.legs && r.legs[0]) || {};
      const coords = (r.geometry && r.geometry.coordinates) || [];
      const steps = (leg.steps || [])
        .filter(function (st) {
          return (st.distance || 0) > 15 || (st.maneuver && st.maneuver.type === "arrive");
        })
        .slice(0, 14)
        .map(function (st) {
          return {
            kind: "drive",
            modifier: (st.maneuver && (st.maneuver.type === "arrive" ? "arrive" : st.maneuver.modifier)) || "",
            title: buildOsrmStepTitle(st),
            meta: [formatDistance(st.distance), formatDuration(st.duration)]
              .filter(Boolean)
              .join(" · "),
          };
        });

      return {
        durationSec: Math.round(r.duration || 0),
        distanceMeters: Math.round(r.distance || 0),
        transfers: 0,
        description: leg.summary || "",
        badgeKey: idx === 0 ? "map.fastest" : "map.alternative",
        steps: steps,
        segments: [
          {
            coords: coords,
            color: "#b0883c",
            dashed: false,
          },
        ],
      };
    });

    return { routes: routes, selectedIdx: 0, isFallback: false };
  }

  function buildFallbackTransitData(origin) {
    const straightMeters = haversineMeters(
      origin.lat,
      origin.lng,
      LANDMARKS.venue.lat,
      LANDMARKS.venue.lng
    );
    const approxMeters = Math.round(straightMeters * 1.28);
    // Typical Singapore MRT + walking door-to-door pace (~21 km/h avg + 9 min access/egress)
    const approxSec = Math.max(480, Math.round((approxMeters / 5.8) + 540));

    return {
      isFallback: true,
      selectedIdx: 0,
      routes: [
        {
          durationSec: approxSec,
          distanceMeters: approxMeters,
          transfers: 1,
          badgeKey: "map.transitApprox",
          steps: [
            {
              kind: "walk",
              title: t("map.transitStartStep").replace("{origin}", origin.shortLabel || origin.label),
              meta: t("map.transitStartMeta"),
            },
            {
              kind: "mrt",
              badgeText: "EW",
              badgeBg: "#009645",
              badgeFg: "#ffffff",
              title: t("map.transitFinalStep"),
              meta: t("map.transitFinalMeta"),
            },
          ],
          segments: [
            {
              coords: [
                [origin.lng, origin.lat],
                [LANDMARKS.mrt.lng, LANDMARKS.mrt.lat],
              ],
              color: "#b0883c",
              dashed: true,
            },
            {
              coords: [
                [LANDMARKS.mrt.lng, LANDMARKS.mrt.lat],
                [LANDMARKS.venue.lng, LANDMARKS.venue.lat],
              ],
              color: "#009645",
              dashed: false,
            },
          ],
        },
      ],
    };
  }

  function renderActiveRouteOverlay() {
    if (!mapRouteOverlay || !selectedOrigin) return;

    mapRouteOverlay.hidden = false;
    if (mapStageEl) mapStageEl.classList.add("has-route-open");

    routeTabButtons.forEach(function (btn) {
      const isAct = btn.getAttribute("data-travel-mode") === activeTravelMode;
      btn.setAttribute("aria-selected", String(isAct));
    });

    updateGoogleMapsDeepLink();

    const modeData = routeCache[activeTravelMode];
    if (!modeData) return;

    const routes = modeData.routes || [];
    const selectedIdx = Math.min(modeData.selectedIdx || 0, Math.max(0, routes.length - 1));
    const activeRoute = routes[selectedIdx];

    if (!activeRoute) {
      setRouteOverlayStatus(t("map.noRoute"), true);
      routeOptionsEl.innerHTML = "";
      routeSelectedBar.hidden = false;
      routeSelectedSummary.textContent = "";
      routeOriginLabel.textContent = selectedOrigin.label;
      routeOriginLabel.hidden = false;
      routeStepsEl.innerHTML = "";
      return;
    }

    setRouteOverlayStatus("", false);

    // Render route alternatives list
    routeOptionsEl.innerHTML = routes
      .map(function (rt, idx) {
        const isSel = idx === selectedIdx;
        const leftText =
          activeTravelMode === "transit"
            ? modeData.isFallback
              ? "~" + formatDuration(rt.durationSec) + " · " + formatDistance(rt.distanceMeters)
              : formatDuration(rt.durationSec) + " · " + formatTransfers(rt.transfers)
            : formatDuration(rt.durationSec) + " · " + formatDistance(rt.distanceMeters);
        const badgeText = rt.badgeKey ? t(rt.badgeKey) : "";
        return (
          '<button type="button" role="option" aria-selected="' +
          String(isSel) +
          '" class="route-option' +
          (isSel ? " is-selected" : "") +
          '" data-route-idx="' +
          idx +
          '">' +
          '<span class="route-option__title">' +
          escapeHtml(leftText) +
          "</span>" +
          (badgeText
            ? '<span class="route-option__badge">' + escapeHtml(badgeText) + "</span>"
            : "") +
          "</button>"
        );
      })
      .join("");

    // Render selected summary header + Clear button + origin address
    routeSelectedSummary.textContent =
      activeTravelMode === "transit"
        ? modeData.isFallback
          ? "~" + formatDuration(activeRoute.durationSec) + " · " + formatDistance(activeRoute.distanceMeters)
          : formatDuration(activeRoute.durationSec) + " · " + formatTransfers(activeRoute.transfers)
        : formatDuration(activeRoute.durationSec) + " · " + formatDistance(activeRoute.distanceMeters);
    routeSelectedBar.hidden = false;
    routeOriginLabel.textContent = selectedOrigin.label;
    routeOriginLabel.hidden = false;

    // Render step-by-step cards
    let stepsHtml = (activeRoute.steps || [])
      .map(function (st) {
        let badgeHtml = "";
        if (st.kind === "walk") {
          badgeHtml =
            '<span class="route-step__badge route-step__badge--walk">' +
            getWalkIconSvg() +
            "</span>";
        } else if (st.kind === "mrt") {
          const isCc = st.badgeText === "CC" || st.badgeText === "CE";
          badgeHtml =
            '<span class="route-step__badge route-step__badge--mrt' +
            (isCc ? " route-step__badge--cc" : "") +
            '" style="background:' +
            escapeHtml(st.badgeBg || "#3a4430") +
            ";color:" +
            escapeHtml(st.badgeFg || "#ffffff") +
            '">' +
            escapeHtml(st.badgeText || "MRT") +
            "</span>";
        } else if (st.kind === "bus") {
          badgeHtml =
            '<span class="route-step__badge route-step__badge--bus">' +
            escapeHtml(st.badgeText || "BUS") +
            "</span>";
        } else {
          badgeHtml =
            '<span class="route-step__badge route-step__badge--drive">' +
            getDriveIconSvg(st.modifier) +
            "</span>";
        }

        return (
          '<div class="route-step">' +
          badgeHtml +
          '<div class="route-step__body">' +
          '<div class="route-step__title">' +
          escapeHtml(st.title) +
          "</div>" +
          (st.meta
            ? '<div class="route-step__meta">' + escapeHtml(st.meta) + "</div>"
            : "") +
          "</div></div>"
        );
      })
      .join("");

    if (modeData.isFallback && activeTravelMode === "transit") {
      stepsHtml +=
        '<div class="route-fallback-note">' +
        escapeHtml(t("map.transitFallbackNotice")) +
        "</div>";
    }

    routeStepsEl.innerHTML = stepsHtml;
    drawRouteOnMap(selectedOrigin, activeRoute.segments);
  }

  function getSgMrtLineName(code, fallbackName) {
    const namesEn = {
      EW: "East-West Line",
      CG: "East-West Line",
      NS: "North-South Line",
      NE: "North East Line",
      CC: "Circle Line",
      CE: "Circle Line",
      DT: "Downtown Line",
      TE: "Thomson-East Coast Line",
      BP: "Bukit Panjang LRT",
      SK: "Sengkang LRT",
      SW: "Sengkang LRT",
      SE: "Sengkang LRT",
      PG: "Punggol LRT",
      PW: "Punggol LRT",
      PE: "Punggol LRT",
      LRT: "LRT",
    };
    const namesZh = {
      EW: "东西线（绿线）",
      CG: "东西线（绿线）",
      NS: "南北线（红线）",
      NE: "东北线（紫线）",
      CC: "环线（黄线）",
      CE: "环线（黄线）",
      DT: "市区线（蓝线）",
      TE: "汤申-东海岸线（棕线）",
      BP: "武吉班让轻轨",
      SK: "盛港轻轨",
      SW: "盛港轻轨",
      SE: "盛港轻轨",
      PG: "榜鹅轻轨",
      PW: "榜鹅轻轨",
      PE: "榜鹅轻轨",
      LRT: "轻轨 LRT",
    };
    const map = currentLang === "zh" ? namesZh : namesEn;
    return map[code] || fallbackName || code;
  }

  function cleanOneMapPlaceName(name) {
    if (!name) return "";
    const trimmed = String(name).trim();
    if (/^destination$/i.test(trimmed)) return "Andaz by Hyatt";
    if (/^origin$/i.test(trimmed)) return selectedOrigin ? selectedOrigin.shortLabel || "Origin" : "Origin";
    // Convert ALL-CAPS station/stop names nicely while preserving short acronyms
    if (trimmed === trimmed.toUpperCase() && trimmed.length > 3) {
      return trimmed
        .toLowerCase()
        .replace(/\b([a-z])/g, function (m) {
          return m.toUpperCase();
        })
        .replace(/\bMrt\b/g, "MRT")
        .replace(/\bLrt\b/g, "LRT")
        .replace(/\bDuo\b/g, "DUO")
        .replace(/\bStn\b/g, "Stn")
        .replace(/\bBlk\b/g, "Blk")
        .replace(/\bOpp\b/g, "Opp")
        .replace(/\bAft\b/g, "Aft")
        .replace(/\bBef\b/g, "Bef");
    }
    return trimmed;
  }

  function parseOneMapDriveRouteObj(obj, idx) {
    const summary = (obj && obj.route_summary) || {};
    const coords = obj && obj.route_geometry ? decodeGooglePolyline(obj.route_geometry) : [];
    const rawInstr = Array.isArray(obj && obj.route_instructions) ? obj.route_instructions : [];
    const steps = rawInstr
      .filter(function (row) {
        return Array.isArray(row) && row.length >= 2;
      })
      .slice(0, 16)
      .map(function (row) {
        const dir = String(row[0] || "");
        const street = String(row[1] || "");
        const dist = Number(row[2]) || 0;
        const dur = Number(row[4]) || 0;
        const fullText = row[9] ? String(row[9]) : street ? dir + " — " + street : dir;
        const dirLower = dir.toLowerCase();
        let mod = "";
        if (dirLower.indexOf("destination") !== -1 || dirLower.indexOf("arrive") !== -1) mod = "arrive";
        else if (dirLower.indexOf("left") !== -1) mod = "left";
        else if (dirLower.indexOf("right") !== -1) mod = "right";

        return {
          kind: "drive",
          modifier: mod,
          title: mod === "arrive" ? t("map.driveArrive") : fullText,
          meta: [formatDistance(dist), formatDuration(dur)].filter(Boolean).join(" · "),
        };
      });

    return {
      durationSec: Math.round(Number(summary.total_time) || 0),
      distanceMeters: Math.round(Number(summary.total_distance) || 0),
      transfers: 0,
      description: summary.end_point || "",
      badgeKey: idx === 0 ? "map.fastest" : "map.alternative",
      steps: steps,
      segments: [
        {
          coords: coords,
          color: "#b0883c",
          dashed: false,
        },
      ],
    };
  }

  async function fetchOneMapRoutes(origin, mode) {
    const oneMapMode = mode === "drive" ? "drive" : "pt";
    const url =
      ONEMAP_PROXY_URL +
      "/route?start=" +
      encodeURIComponent(origin.lat + "," + origin.lng) +
      "&end=" +
      encodeURIComponent(LANDMARKS.venue.lat + "," + LANDMARKS.venue.lng) +
      "&mode=" +
      oneMapMode;

    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("OneMap proxy route error: " + res.status);
    const data = await res.json();

    if (oneMapMode === "drive") {
      if (!data.route_summary && !data.route_geometry) {
        throw new Error("No OneMap drive route returned");
      }
      const list = [parseOneMapDriveRouteObj(data, 0)];
      if (Array.isArray(data.alternativeroute)) {
        data.alternativeroute.slice(0, 2).forEach(function (alt, idx) {
          if (alt && (alt.route_summary || alt.route_geometry)) {
            list.push(parseOneMapDriveRouteObj(alt, idx + 1));
          }
        });
      }
      return { routes: list, selectedIdx: 0, isFallback: false };
    }

    // Parse OneMap Public Transport (plan.itineraries[])
    const itineraries = (data && data.plan && data.plan.itineraries) || [];
    if (!itineraries.length) throw new Error("No OneMap transit itineraries returned");

    const parsed = itineraries.slice(0, 3).map(function (it) {
      const legs = Array.isArray(it.legs) ? it.legs : [];
      let transitLegs = 0;
      let totalDist = 0;
      const steps = [];
      const segments = [];

      legs.forEach(function (leg) {
        const legMode = String(leg.mode || "").toUpperCase();
        const legDur = Math.round(Number(leg.duration) || 0);
        const legDist = Math.round(Number(leg.distance) || 0);
        totalDist += legDist;
        const toName = cleanOneMapPlaceName(leg.to && leg.to.name);
        const coords =
          leg.legGeometry && leg.legGeometry.points
            ? decodeGooglePolyline(leg.legGeometry.points)
            : [];

        if (legMode === "WALK") {
          const walkTitle = toName
            ? (currentLang === "zh" ? "步行至 " : "Walk to ") + toName
            : currentLang === "zh"
              ? "步行"
              : "Walk";
          steps.push({
            kind: "walk",
            title: walkTitle,
            meta: [formatDistance(legDist), formatDuration(legDur)].filter(Boolean).join(" · "),
          });
          if (coords.length >= 2) {
            segments.push({ coords: coords, color: "#b0883c", dashed: true });
          }
        } else if (legMode === "BUS") {
          transitLegs += 1;
          const busNum = String(leg.routeShortName || leg.route || "BUS").trim();
          const stopCount = Array.isArray(leg.intermediateStops)
            ? leg.intermediateStops.length + 1
            : 0;
          steps.push({
            kind: "bus",
            badgeText: busNum,
            title:
              (currentLang === "zh" ? "巴士 " : "Bus ") +
              busNum +
              (toName ? (currentLang === "zh" ? " 至 " : " to ") + toName : ""),
            meta: [formatStops(stopCount), formatDuration(legDur)].filter(Boolean).join(" · "),
          });
          if (coords.length >= 2) {
            segments.push({ coords: coords, color: "#6c4f82", dashed: false });
          }
        } else {
          // SUBWAY / RAIL / TRAM (MRT or LRT)
          transitLegs += 1;
          const rawShort = String(leg.routeShortName || leg.route || "").trim();
          const rawLong = String(leg.routeLongName || "").trim();
          const mrt = detectSgMrtBadge(rawLong || rawShort, rawShort, leg.routeColor ? "#" + leg.routeColor : "");
          const lineName = getSgMrtLineName(mrt.code, rawLong || rawShort);
          const stopCount = Array.isArray(leg.intermediateStops)
            ? leg.intermediateStops.length + 1
            : 0;
          steps.push({
            kind: "mrt",
            badgeText: mrt.code,
            badgeBg: mrt.bg,
            badgeFg: mrt.fg,
            title:
              lineName +
              (toName ? (currentLang === "zh" ? " 至 " : " to ") + toName : ""),
            meta: [formatStops(stopCount), formatDuration(legDur)].filter(Boolean).join(" · "),
          });
          if (coords.length >= 2) {
            segments.push({ coords: coords, color: mrt.bg, dashed: false });
          }
        }
      });

      const transfers =
        typeof it.transfers === "number" ? Math.max(0, it.transfers) : Math.max(0, transitLegs - 1);

      return {
        durationSec: Math.round(Number(it.duration) || 0),
        distanceMeters: totalDist,
        transfers: transfers,
        steps: steps,
        segments: segments,
      };
    });

    const minDuration = Math.min.apply(
      null,
      parsed.map(function (r) {
        return r.durationSec;
      })
    );
    const minTransfers = Math.min.apply(
      null,
      parsed.map(function (r) {
        return r.transfers;
      })
    );

    parsed.forEach(function (r) {
      if (r.durationSec <= minDuration + 60) {
        r.badgeKey = "map.fastest";
      } else if (r.transfers === minTransfers) {
        r.badgeKey = "map.fewestTransfers";
      } else {
        r.badgeKey = "map.alternative";
      }
    });

    return { routes: parsed, selectedIdx: 0, isFallback: false };
  }

  async function loadRouteForCurrentMode() {
    if (!selectedOrigin) return;

    if (routeCache[activeTravelMode]) {
      renderActiveRouteOverlay();
      return;
    }

    const reqId = ++routeRequestSeq;
    mapRouteOverlay.hidden = false;
    if (mapStageEl) mapStageEl.classList.add("has-route-open");
    routeTabButtons.forEach(function (btn) {
      btn.setAttribute("aria-selected", String(btn.getAttribute("data-travel-mode") === activeTravelMode));
    });
    updateGoogleMapsDeepLink();
    routeOptionsEl.innerHTML = "";
    routeStepsEl.innerHTML = "";
    routeSelectedBar.hidden = false;
    routeSelectedSummary.textContent = "";
    routeOriginLabel.textContent = selectedOrigin.label;
    routeOriginLabel.hidden = false;
    setRouteOverlayStatus(t("map.calculating"), false);

    if (ONEMAP_PROXY_URL) {
      try {
        const oneMapData = await fetchOneMapRoutes(selectedOrigin, activeTravelMode);
        if (reqId !== routeRequestSeq) return;
        routeCache[activeTravelMode] = oneMapData;
        renderActiveRouteOverlay();
        return;
      } catch (err) {
        // Fall back gracefully if OneMap proxy fails
      }
    }

    if (GOOGLE_ROUTES_API_KEY) {
      try {
        const googleData = await fetchGoogleRoutes(selectedOrigin, activeTravelMode);
        if (reqId !== routeRequestSeq) return;
        routeCache[activeTravelMode] = googleData;
        renderActiveRouteOverlay();
        return;
      } catch (err) {
        // Fall back gracefully if key lacks Routes API or fails
      }
    }

    if (activeTravelMode === "drive") {
      try {
        const osrmData = await fetchOsrmDriveRoutes(selectedOrigin);
        if (reqId !== routeRequestSeq) return;
        routeCache.drive = osrmData;
        renderActiveRouteOverlay();
      } catch (err) {
        if (reqId !== routeRequestSeq) return;
        setRouteOverlayStatus(t("map.noRoute"), true);
      }
    } else {
      const transitPreview = buildFallbackTransitData(selectedOrigin);
      if (reqId !== routeRequestSeq) return;
      routeCache.transit = transitPreview;
      renderActiveRouteOverlay();
    }
  }

  async function selectSuggestion(item) {
    hideSuggestions();
    if (!item) return;

    let origin = {
      label: item.label,
      shortLabel: item.postal ? "Singapore " + item.postal : item.label,
      postal: item.postal || "",
      lat: item.lat,
      lng: item.lng,
      placeId: item.placeId || "",
    };

    if (mapPostalInput) {
      mapPostalInput.value = item.postal || item.label;
    }

    if (item.source === "google" && item.placeId && typeof origin.lat !== "number") {
      mapRouteOverlay.hidden = false;
      if (mapStageEl) mapStageEl.classList.add("has-route-open");
      setRouteOverlayStatus(t("map.calculating"), false);
      try {
        const resolved = await resolveGooglePlaceCoordinates(item.placeId, item.label);
        origin.label = resolved.label || origin.label;
        origin.lat = resolved.lat;
        origin.lng = resolved.lng;
      } catch (err) {
        setRouteOverlayStatus(t("map.noRoute"), true);
        return;
      }
    }

    selectedOrigin = origin;
    routeCache = {};
    loadRouteForCurrentMode();
  }

  function clearActiveRoute(resetCamera) {
    selectedOrigin = null;
    routeCache = {};
    hideSuggestions();
    if (mapPostalInput) mapPostalInput.value = "";
    if (mapRouteOverlay) mapRouteOverlay.hidden = true;
    if (mapStageEl) mapStageEl.classList.remove("has-route-open");
    setRouteOverlayStatus("", false);
    if (routeOptionsEl) routeOptionsEl.innerHTML = "";
    if (routeStepsEl) routeStepsEl.innerHTML = "";
    if (routeSelectedBar) routeSelectedBar.hidden = true;
    if (routeOriginLabel) routeOriginLabel.hidden = true;
    clearMapRouteGraphics();

    if (resetCamera && maplibreMap) {
      const cam = getOverviewCamera(activeMapMode);
      maplibreMap.flyTo({
        center: cam.center,
        zoom: cam.zoom,
        pitch: 0,
        bearing: 0,
        duration: 550,
      });
    }
  }

  function refreshMapLanguage() {
    if (venueMarker && venueMarker.getPopup()) {
      venueMarker.getPopup().setHTML(buildVenuePopupHtml());
    }
    if (selectedOrigin && !mapRouteOverlay.hidden) {
      if (routeCache.transit && routeCache.transit.isFallback) {
        routeCache.transit = buildFallbackTransitData(selectedOrigin);
      }
      renderActiveRouteOverlay();
    }
  }

  // Postal input auto-fill & keyboard navigation
  if (mapPostalInput) {
    mapPostalInput.addEventListener("input", function () {
      clearTimeout(suggestDebounceTimer);
      suggestDebounceTimer = setTimeout(handleAutocompleteInput, 220);
    });

    mapPostalInput.addEventListener("keydown", function (event) {
      if (!currentSuggestions.length || mapSuggestionsEl.hidden) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        activeSuggestionIdx = (activeSuggestionIdx + 1) % currentSuggestions.length;
        highlightSuggestion(activeSuggestionIdx);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        activeSuggestionIdx =
          (activeSuggestionIdx - 1 + currentSuggestions.length) % currentSuggestions.length;
        highlightSuggestion(activeSuggestionIdx);
      } else if (event.key === "Enter" && activeSuggestionIdx >= 0) {
        event.preventDefault();
        selectSuggestion(currentSuggestions[activeSuggestionIdx]);
      } else if (event.key === "Escape") {
        hideSuggestions();
      }
    });
  }

  if (mapSuggestionsEl) {
    mapSuggestionsEl.addEventListener("click", function (event) {
      const btn = event.target.closest(".map-suggestion-item");
      if (!btn) return;
      const idx = parseInt(btn.getAttribute("data-idx"), 10);
      if (!isNaN(idx) && currentSuggestions[idx]) {
        selectSuggestion(currentSuggestions[idx]);
      }
    });
  }

  document.addEventListener("click", function (event) {
    if (mapDirectionsBox && !mapDirectionsBox.contains(event.target)) {
      hideSuggestions();
    }
  });

  if (mapDirectionsForm && mapPostalInput) {
    mapDirectionsForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      trackVercelEvent("map_directions_search");
      const raw = mapPostalInput.value.trim();
      if (!raw) {
        mapPostalInput.focus();
        return;
      }

      if (activeSuggestionIdx >= 0 && currentSuggestions[activeSuggestionIdx]) {
        selectSuggestion(currentSuggestions[activeSuggestionIdx]);
        return;
      }
      if (currentSuggestions.length) {
        selectSuggestion(currentSuggestions[0]);
        return;
      }

      // Direct search submit without clicking a suggestion first
      hideSuggestions();
      mapRouteOverlay.hidden = false;
      if (mapStageEl) mapStageEl.classList.add("has-route-open");
      setRouteOverlayStatus(t("map.searching"), false);

      if (ONEMAP_PROXY_URL) {
        try {
          const items = await fetchOneMapSuggestions(raw);
          if (items.length) {
            selectSuggestion(items[0]);
            return;
          }
        } catch (err) {
          // fall through to Google/local/Nominatim
        }
      }

      if (GOOGLE_PLACES_API_KEY) {
        try {
          const items = await fetchGooglePlacesSuggestions(raw);
          if (items.length) {
            selectSuggestion(items[0]);
            return;
          }
        } catch (err) {
          // fall through to local/nominatim
        }
      }

      const local = searchLocalSgDirectory(raw);
      if (local.length && (!/^\d{6}$/.test(raw) || local[0].postal === raw)) {
        selectSuggestion(local[0]);
        return;
      }

      try {
        const nom = await fetchNominatimSuggestions(raw);
        if (nom.length) {
          selectSuggestion(nom[0]);
          return;
        }
      } catch (err) {
        // ignore
      }

      if (local.length) {
        selectSuggestion(local[0]);
        return;
      }

      setRouteOverlayStatus(t("map.noMatches"), true);
    });
  }

  // Mode tab switching (Public Transport / Drive)
  routeTabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const mode = btn.getAttribute("data-travel-mode") === "drive" ? "drive" : "transit";
      if (mode === activeTravelMode && routeCache[mode]) return;
      activeTravelMode = mode;
      if (selectedOrigin) {
        loadRouteForCurrentMode();
      } else {
        routeTabButtons.forEach(function (b) {
          b.setAttribute("aria-selected", String(b.getAttribute("data-travel-mode") === activeTravelMode));
        });
      }
    });
  });

  // Select route alternative
  if (routeOptionsEl) {
    routeOptionsEl.addEventListener("click", function (event) {
      const btn = event.target.closest(".route-option");
      if (!btn) return;
      const idx = parseInt(btn.getAttribute("data-route-idx"), 10);
      const modeData = routeCache[activeTravelMode];
      if (!modeData || isNaN(idx) || !modeData.routes[idx]) return;
      modeData.selectedIdx = idx;
      renderActiveRouteOverlay();
    });
  }

  if (routeClearBtn) {
    routeClearBtn.addEventListener("click", function () {
      clearActiveRoute(true);
    });
  }

  // Unified Floating + / - / Re-center Controls
  const mapZoomInBtn = document.getElementById("map-zoom-in");
  const mapZoomOutBtn = document.getElementById("map-zoom-out");
  const mapResetAngleBtn = document.getElementById("map-reset-angle");
  if (mapZoomInBtn && mapZoomOutBtn) {
    mapZoomInBtn.addEventListener("click", function () {
      if (maplibreMap) maplibreMap.zoomIn({ duration: 250 });
    });
    mapZoomOutBtn.addEventListener("click", function () {
      if (maplibreMap) maplibreMap.zoomOut({ duration: 250 });
    });
  }
  if (mapResetAngleBtn) {
    mapResetAngleBtn.addEventListener("click", function () {
      if (!maplibreMap) return;
      const cam = getOverviewCamera(activeMapMode);
      maplibreMap.flyTo({
        center: cam.center,
        zoom: cam.zoom,
        pitch: 0,
        bearing: 0,
        duration: 550,
      });
    });
  }

  document.querySelectorAll(".js-map-mode").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const mode = btn.getAttribute("data-mode");
      trackVercelEvent("map_mode_switch", { mode: mode });
      applyMapMode(mode, true);
    });
  });

  // Initialize crisp flat north-up OpenFreeMap Bright map immediately
  initMapLibreMap();

  // --------------------------------------------------------------------------
  // 6. Calendar (.ics) Download Generator
  // --------------------------------------------------------------------------
  const calendarEvents = {
    cocktail: {
      filename: "seah-yi-and-charlene-cocktail-reception.ics",
      summary: "Seah Yi & Charlene — Cocktail Reception",
      dtStart: "20270612T030000Z",
      dtEnd: "20270612T040000Z",
      location: "Reception Area, Level 3, Andaz by Hyatt, 5 Fraser Street, Singapore 189354",
      description:
        "Cocktail Reception for Seah Yi & Charlene's Wedding. Attire: Formal Attire. Nearest MRT: Bugis (Exit D via DUO Galleria).",
    },
    banquet: {
      filename: "seah-yi-and-charlene-wedding-banquet.ics",
      summary: "Seah Yi & Charlene — Wedding Banquet",
      dtStart: "20270612T040000Z",
      dtEnd: "20270612T073000Z",
      location: "The Glasshouse, Level 3, Andaz by Hyatt, 5 Fraser Street, Singapore 189354",
      description:
        "Wedding Lunch Banquet for Seah Yi & Charlene. Doors open at 11:45. Attire: Formal Attire.",
    },
    full: {
      filename: "seah-yi-and-charlene-wedding.ics",
      summary: "Seah Yi & Charlene's Wedding",
      dtStart: "20270612T030000Z",
      dtEnd: "20270612T073000Z",
      location: "Andaz by Hyatt, Level 3, 5 Fraser Street, Singapore 189354",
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
      const ev = btn.getAttribute("data-event");
      trackVercelEvent("calendar_download", { event: ev || "full" });
      downloadICS(ev);
    });
  });

  // Track external Google Calendar & Google Maps clicks + Hero quick-dock clicks
  document.addEventListener("click", function (event) {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (href.indexOf("calendar.google.com") !== -1) {
      trackVercelEvent("google_calendar_click");
    } else if (href.indexOf("google.com/maps") !== -1) {
      trackVercelEvent("google_maps_click");
    } else if (link.classList.contains("porcelain-dock__tile") || link.id === "hero-rsvp-cta") {
      trackVercelEvent("hero_cta_click", { target: href });
    }
  });

  // --------------------------------------------------------------------------
  // 7. General Information (FAQ Accordion)
  // --------------------------------------------------------------------------
  document.querySelectorAll(".faq-trigger").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const panel = document.getElementById(trigger.getAttribute("aria-controls"));
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!isExpanded));
      panel.classList.toggle("is-open", !isExpanded);
      if (!isExpanded) {
        trackVercelEvent("faq_open", { item: trigger.id || "faq" });
      }
    });
  });

  // --------------------------------------------------------------------------
  // 8. Gallery Lightbox
  // --------------------------------------------------------------------------
  const galleryPhotos = [
    {
      src: "assets/images/gal-meadow-walk.jpg?v=4",
      alt: "Seah Yi walking across the golden alpine meadow toward Charlene on horseback beneath snow-capped mountains",
      captionKey: "gallery.cap0",
    },
    {
      src: "assets/images/gal-veil-smile.jpg?v=4",
      alt: "Seah Yi and Charlene smiling warmly beneath a floating bridal veil in the mountains",
      captionKey: "gallery.cap1",
    },
    {
      src: "assets/images/gal-proposal.jpg?v=4",
      alt: "Seah Yi proposing on one knee to Charlene at sunrise in the mountains",
      captionKey: "gallery.cap2",
    },
    {
      src: "assets/images/gal-ring.jpg?v=4",
      alt: "Close-up of Seah Yi slipping the engagement ring onto Charlene's finger in warm sunlight",
      captionKey: "gallery.cap3",
    },
    {
      src: "assets/images/gal-lift-hug.jpg?v=4",
      alt: "Seah Yi lifting Charlene in a joyful embrace in the sunlit mountain field",
      captionKey: "gallery.cap4",
    },
    {
      src: "assets/images/gal-veil-joy.jpg?v=4",
      alt: "Seah Yi lifting Charlene's flowing veil in the sunlit mountain field as they laugh together",
      captionKey: "gallery.cap5",
    },
    {
      src: "assets/images/gal-editorial.jpg?v=4",
      alt: "High-fashion pre-wedding portrait of Seah Yi and Charlene in sunglasses against the blue mountain sky",
      captionKey: "gallery.cap6",
    },
    {
      src: "assets/images/gal-candid.jpg?v=4",
      alt: "Candid sunlit portrait of Seah Yi and Charlene laughing in sunglasses in the golden meadow",
      captionKey: "gallery.cap7",
    },
    {
      src: "assets/images/gal-denim.jpg?v=4",
      alt: "Seah Yi and Charlene laughing together in matching denim jackets on a sunlit green meadow",
      captionKey: "gallery.cap8",
    },
    {
      src: "assets/images/gal-golden-kiss.jpg?v=4",
      alt: "Seah Yi and Charlene sharing a sunlit kiss in golden hour flare in the mountains",
      captionKey: "gallery.cap9",
    },
    {
      src: "assets/images/gal-breeze.jpg?v=4",
      alt: "Charlene in her sweeping white wedding gown and veil on horseback beside Seah Yi in the mountains",
      captionKey: "gallery.cap10",
    },
    // Column 1 (2 portraits + 4 landscapes = exact flush height)
    { src: "assets/images/album-01.jpg", alt: "Charlene in a black beanie against soft alpine mountains", captionKey: "gallery.cap11", portrait: true },
    { src: "assets/images/album-02.jpg", alt: "Seah Yi and Charlene reading a map by warm lantern light at dusk", captionKey: "gallery.cap12" },
    { src: "assets/images/album-03.jpg", alt: "Seah Yi and Charlene laughing together inside the car", captionKey: "gallery.cap13" },
    { src: "assets/images/album-06.jpg", alt: "Portrait of Seah Yi in sunglasses beside the white off-road vehicle", captionKey: "gallery.cap16", portrait: true },
    { src: "assets/images/album-05.jpg", alt: "Seah Yi and Charlene holding a warm lantern together with hiking packs", captionKey: "gallery.cap15" },
    { src: "assets/images/album-18.jpg", alt: "Seah Yi and Charlene laughing joyfully together under the open sky", captionKey: "gallery.cap14" },
    // Column 2 (2 portraits + 4 landscapes = exact flush height)
    { src: "assets/images/album-09.jpg", alt: "Seah Yi and Charlene sitting back to back on the roof rack at twilight", captionKey: "gallery.cap19" },
    { src: "assets/images/album-07.jpg", alt: "Charlene spreading her arms wide on Seah Yi's shoulders before snow peaks", captionKey: "gallery.cap17", portrait: true },
    { src: "assets/images/album-10.jpg", alt: "Golden hour silhouette of Seah Yi and Charlene walking toward each other in tall grass", captionKey: "gallery.cap20" },
    { src: "assets/images/album-12.jpg", alt: "Seah Yi and Charlene on horseback facing each other beneath towering snow peaks", captionKey: "gallery.cap22" },
    { src: "assets/images/album-08.jpg", alt: "Seah Yi and Charlene standing hand in hand on top of the car facing the mountains", captionKey: "gallery.cap18", portrait: true },
    { src: "assets/images/album-13.jpg", alt: "Seah Yi and Charlene riding side by side toward snow-capped mountains", captionKey: "gallery.cap23" },
    // Column 3 (2 portraits + 4 landscapes = exact flush height)
    { src: "assets/images/album-11.jpg", alt: "Charlene in her white wedding gown beside a black horse", captionKey: "gallery.cap21", portrait: true },
    { src: "assets/images/album-14.jpg", alt: "Editorial close-up of Seah Yi and Charlene in sunglasses with a black horse", captionKey: "gallery.cap24" },
    { src: "assets/images/album-16.jpg", alt: "Seah Yi and Charlene running joyfully across the sunlit alpine meadow", captionKey: "gallery.cap26" },
    { src: "assets/images/album-15.jpg", alt: "High-fashion portrait of Charlene on horseback with Seah Yi in sunglasses", captionKey: "gallery.cap25", portrait: true },
    { src: "assets/images/album-17.jpg", alt: "Wide golden meadow portrait of Seah Yi and Charlene celebrating beneath a flowing veil", captionKey: "gallery.cap27" },
    { src: "assets/images/album-19.jpg", alt: "Seah Yi and Charlene smiling at each other by the alpine river in traditional kebaya", captionKey: "gallery.cap28" },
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
    lightboxCaption.textContent =
      t(photo.captionKey) + " (" + (currentPhotoIndex + 1) + " / " + galleryPhotos.length + ")";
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

  const gallerySection = document.getElementById("gallery");
  if (gallerySection) {
    gallerySection.addEventListener("click", function (event) {
      const btn = event.target.closest(".js-lightbox-trigger");
      if (!btn) return;
      openLightbox(parseInt(btn.getAttribute("data-index"), 10) || 0);
    });
  }

  const albumExtraEl = document.getElementById("gallery-album-extra");
  const toggleAlbumBtn = document.getElementById("toggle-full-album-btn");
  let albumRendered = false;

  if (albumExtraEl && toggleAlbumBtn) {
    toggleAlbumBtn.addEventListener("click", function () {
      const isOpening = albumExtraEl.hidden;
      if (isOpening && !albumRendered) {
        albumRendered = true;
        albumExtraEl.innerHTML = galleryPhotos
          .slice(11)
          .map(function (photo, offset) {
            const idx = 11 + offset;
            const tileCls =
              "gallery-tile js-lightbox-trigger" + (photo.portrait ? " gallery-tile--portrait" : "");
            return (
              '<button type="button" class="' +
              tileCls +
              '" data-index="' +
              idx +
              '" aria-label="Open photo: ' +
              t(photo.captionKey) +
              '">' +
              '<img src="' +
              photo.src +
              '" alt="' +
              photo.alt +
              '" loading="lazy" />' +
              '<span class="gallery-tile__overlay">' +
              '<span class="gallery-tile__title" data-i18n="' +
              photo.captionKey +
              '">' +
              t(photo.captionKey) +
              "</span>" +
              '<span class="gallery-tile__zoom" data-i18n="gallery.view">' +
              t("gallery.view") +
              "</span>" +
              "</span>" +
              "</button>"
            );
          })
          .join("");
      }

      albumExtraEl.hidden = !isOpening;
      toggleAlbumBtn.setAttribute("aria-expanded", String(isOpening));
      const key = isOpening ? "gallery.hideAlbum" : "gallery.viewAlbum";
      toggleAlbumBtn.setAttribute("data-i18n", key);
      toggleAlbumBtn.textContent = t(key);
    });
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", function () {
    renderLightboxPhoto(currentPhotoIndex - 1);
  });
  lightboxNext.addEventListener("click", function () {
    renderLightboxPhoto(currentPhotoIndex + 1);
  });
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (lightbox.classList.contains("is-open")) closeLightbox();
      if (mobileDrawer.classList.contains("is-open")) setDrawerState(false);
    } else if (lightbox.classList.contains("is-open")) {
      if (event.key === "ArrowLeft") renderLightboxPhoto(currentPhotoIndex - 1);
      else if (event.key === "ArrowRight") renderLightboxPhoto(currentPhotoIndex + 1);
    }
  });

  // --------------------------------------------------------------------------
  // 9. Interactive Consolidated Group / Party RSVP Form (Supabase + Admin Sync)
  // --------------------------------------------------------------------------
  const RSVP_STORAGE_KEY = "seahyi_charlene_rsvp_v2";
  const ADMIN_GROUPS_KEY = "seahyi_charlene_groups_v4";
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
  const rsvpGroupNameInput = document.getElementById("rsvp-group-name");
  const rsvpPartyMembersEl = document.getElementById("rsvp-party-members");
  const rsvpAddMemberBtn = document.getElementById("rsvp-add-member-btn");
  let lastSavedRsvp = null;

  const rsvpDietarySelect = document.getElementById("rsvp-dietary");
  const rsvpDietaryDetailInput = document.getElementById("rsvp-dietary-detail");

  function parseDietaryValue(raw) {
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

  function composeDietaryValue(code, detail) {
    const c = String(code || "none").trim();
    const d = String(detail || "").trim();
    if (c === "allergy") return d ? "Allergy: " + d : "allergy";
    if (c === "other") return d ? "Special Diet: " + d : "other";
    return c || "none";
  }

  function syncDietDetailInput(selectEl, detailEl, shouldFocus) {
    if (!selectEl || !detailEl) return;
    const val = selectEl.value;
    const needsDetail = val === "allergy" || val === "other";
    detailEl.hidden = !needsDetail;
    if (needsDetail) {
      detailEl.placeholder = val === "allergy" ? t("diet.allergyPh") : t("diet.otherPh");
      if (shouldFocus) detailEl.focus();
    } else {
      detailEl.value = "";
    }
  }

  if (rsvpDietarySelect && rsvpDietaryDetailInput) {
    rsvpDietarySelect.addEventListener("change", function () {
      syncDietDetailInput(rsvpDietarySelect, rsvpDietaryDetailInput, true);
    });
    syncDietDetailInput(rsvpDietarySelect, rsvpDietaryDetailInput, false);
  }

  function dietLabelForCode(code) {
    const map = {
      none: "diet.none",
      vegetarian: "diet.veg",
      halal: "diet.halal",
      seafood: "diet.seafood",
      kids: "diet.kids",
      allergy: "diet.allergy",
      other: "diet.other",
    };
    return map[code] ? t(map[code]) : code || t("diet.none");
  }

  function createPartyMemberRow(nameVal, dietVal) {
    const row = document.createElement("div");
    row.className = "party-member-row";
    const parsedDiet = parseDietaryValue(dietVal);
    const selDiet = parsedDiet.code;
    row.innerHTML =
      '<input class="form-input js-party-member-name" type="text" placeholder="' +
      escapeHtml(t("rsvp.memberNamePh")) +
      '" value="' +
      escapeHtml(nameVal || "") +
      '" />' +
      '<select class="form-select js-party-member-diet">' +
      '<option value="none"' + (selDiet === "none" ? " selected" : "") + ">" + escapeHtml(t("diet.none")) + "</option>" +
      '<option value="vegetarian"' + (selDiet === "vegetarian" ? " selected" : "") + ">" + escapeHtml(t("diet.veg")) + "</option>" +
      '<option value="halal"' + (selDiet === "halal" ? " selected" : "") + ">" + escapeHtml(t("diet.halal")) + "</option>" +
      '<option value="seafood"' + (selDiet === "seafood" ? " selected" : "") + ">" + escapeHtml(t("diet.seafood")) + "</option>" +
      '<option value="kids"' + (selDiet === "kids" ? " selected" : "") + ">" + escapeHtml(t("diet.kids")) + "</option>" +
      '<option value="allergy"' + (selDiet === "allergy" ? " selected" : "") + ">" + escapeHtml(t("diet.allergy")) + "</option>" +
      '<option value="other"' + (selDiet === "other" ? " selected" : "") + ">" + escapeHtml(t("diet.other")) + "</option>" +
      "</select>" +
      '<button type="button" class="party-remove-btn js-remove-party-member" aria-label="Remove guest">&times;</button>' +
      '<input class="form-input js-party-member-diet-detail party-member-diet-detail" type="text" maxlength="140" value="' +
      escapeHtml(parsedDiet.detail) +
      '" hidden />';
    const selEl = row.querySelector(".js-party-member-diet");
    const detEl = row.querySelector(".js-party-member-diet-detail");
    syncDietDetailInput(selEl, detEl, false);
    selEl.addEventListener("change", function () {
      syncDietDetailInput(selEl, detEl, true);
    });
    return row;
  }

  function ensureAtLeastOneMemberRow() {
    if (rsvpPartyMembersEl && rsvpPartyMembersEl.children.length === 0) {
      rsvpPartyMembersEl.appendChild(createPartyMemberRow("", "none"));
    }
  }

  const rsvpNoteLabelEl = document.getElementById("rsvp-note-label");
  const rsvpNoteInputEl = document.getElementById("rsvp-note");

  function syncConditionalFields() {
    const isAttending = document.getElementById("rsvp-attending-yes").checked;
    const hasParty = document.getElementById("plus-one-yes").checked;
    attendingDetails.hidden = !isAttending;
    partnerBlock.hidden = !(isAttending && hasParty);
    if (isAttending && hasParty) {
      ensureAtLeastOneMemberRow();
    }
    if (rsvpNoteLabelEl) {
      const labelKey = isAttending ? "rsvp.noteLabel" : "rsvp.noteLabelDecline";
      rsvpNoteLabelEl.setAttribute("data-i18n", labelKey);
      rsvpNoteLabelEl.textContent = t(labelKey);
    }
    if (rsvpNoteInputEl) {
      const phKey = isAttending ? "rsvp.notePh" : "rsvp.notePhDecline";
      rsvpNoteInputEl.setAttribute("data-i18n-placeholder", phKey);
      rsvpNoteInputEl.setAttribute("placeholder", t(phKey));
    }
  }

  document.querySelectorAll('input[name="attendance"], input[name="plusOne"]').forEach(function (r) {
    r.addEventListener("change", syncConditionalFields);
  });

  if (rsvpAddMemberBtn && rsvpPartyMembersEl) {
    rsvpAddMemberBtn.addEventListener("click", function () {
      if (rsvpPartyMembersEl.children.length >= 9) return;
      const row = createPartyMemberRow("", "none");
      rsvpPartyMembersEl.appendChild(row);
      const inp = row.querySelector(".js-party-member-name");
      if (inp) inp.focus();
    });

    rsvpPartyMembersEl.addEventListener("click", function (event) {
      const btn = event.target.closest(".js-remove-party-member");
      if (!btn) return;
      if (rsvpPartyMembersEl.children.length <= 1) {
        const inp = rsvpPartyMembersEl.querySelector(".js-party-member-name");
        if (inp) inp.value = "";
        return;
      }
      btn.closest(".party-member-row").remove();
    });
  }
  syncConditionalFields();

  function showConfirmation(data) {
    lastSavedRsvp = data;
    const fullName = data.firstName + " " + data.lastName;
    const isAttending = data.attendance === "attending";

    confirmationHeading.textContent = (
      isAttending ? t("rsvp.confirmYesTitle") : t("rsvp.confirmNoTitle")
    ).replace("{name}", data.firstName);

    confirmationSubtext.textContent = isAttending
      ? t("rsvp.confirmYesSub")
      : t("rsvp.confirmNoSub");

    const rows = [
      "<p><strong>" + t("rsvp.summaryGuest") + ":</strong> " + escapeHtml(fullName) + "</p>",
      "<p><strong>" +
        t("rsvp.summaryResp") +
        ":</strong> " +
        escapeHtml(isAttending ? t("rsvp.acceptTitle") : t("rsvp.declineTitle")) +
        "</p>",
    ];

    if (isAttending) {
      if (data.groupName) {
        rows.push(
          "<p><strong>" + t("rsvp.summaryGroup") + ":</strong> " + escapeHtml(data.groupName) + "</p>"
        );
      }
      rows.push(
        "<p><strong>" +
          t("rsvp.summaryDiet") +
          ":</strong> " +
          escapeHtml(dietLabelForCode(data.dietary)) +
          "</p>"
      );
      if (Array.isArray(data.members) && data.members.length > 0) {
        const memberText = data.members
          .map(function (m) {
            return escapeHtml(m.name) + " (" + escapeHtml(dietLabelForCode(m.dietary)) + ")";
          })
          .join(", ");
        rows.push("<p><strong>" + t("rsvp.summaryParty") + ":</strong> " + memberText + "</p>");
      }
    }

    if (data.note) {
      rows.push(
        "<p><strong>" + t("rsvp.summaryNote") + ":</strong> " + escapeHtml(data.note) + "</p>"
      );
    }

    confirmationSummary.innerHTML = rows.join("");
    rsvpForm.hidden = true;
    rsvpConfirmation.hidden = false;
  }

  function populateFormFromData(data) {
    document.getElementById("rsvp-first-name").value = data.firstName || "";
    document.getElementById("rsvp-last-name").value = data.lastName || "";
    document.getElementById("rsvp-contact").value = data.contact || "";
    const rsvpSideEl = document.getElementById("rsvp-side");
    if (rsvpSideEl && data.side) rsvpSideEl.value = data.side;
    document.getElementById("rsvp-attending-yes").checked = data.attendance !== "declining";
    document.getElementById("rsvp-attending-no").checked = data.attendance === "declining";
    const hasMembers = Array.isArray(data.members) && data.members.length > 0;
    document.getElementById("plus-one-yes").checked = hasMembers;
    document.getElementById("plus-one-no").checked = !hasMembers;
    if (rsvpGroupNameInput) rsvpGroupNameInput.value = data.groupName || "";
    const parsedPrimaryDiet = parseDietaryValue(data.dietary);
    document.getElementById("rsvp-dietary").value = parsedPrimaryDiet.code;
    if (rsvpDietaryDetailInput) {
      rsvpDietaryDetailInput.value = parsedPrimaryDiet.detail;
      syncDietDetailInput(rsvpDietarySelect, rsvpDietaryDetailInput, false);
    }
    document.getElementById("rsvp-note").value = data.note || "";
    if (rsvpPartyMembersEl) {
      rsvpPartyMembersEl.innerHTML = "";
      if (hasMembers) {
        data.members.forEach(function (m) {
          rsvpPartyMembersEl.appendChild(createPartyMemberRow(m.name, m.dietary));
        });
      }
    }
    syncConditionalFields();
  }

  async function saveRsvpToSupabaseOrAdminLocal(payload) {
    const fullName = payload.firstName + " " + payload.lastName;
    const isAttending = payload.attendance === "attending";
    const combinedNotes = payload.side
      ? payload.note
        ? payload.side + " · " + payload.note
        : payload.side
      : payload.note || "";
    const allGuests = [
      { full_name: fullName, is_primary: true, dietary: isAttending ? payload.dietary || "none" : "none" },
    ];
    if (isAttending && Array.isArray(payload.members)) {
      payload.members.forEach(function (m) {
        if (m.name) {
          allGuests.push({ full_name: m.name, is_primary: false, dietary: m.dietary || "none" });
        }
      });
    }

    const derivedGroupName =
      payload.groupName ||
      (allGuests.length > 1 ? payload.lastName + " Family / Party" : fullName);

    // 1. Live Supabase sync (if configured in supabase-config.js)
    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      try {
        let groupId = payload.supabaseGroupId || "";
        if (groupId) {
          const patchRes = await fetch(
            SUPABASE_URL + "/rest/v1/rsvp_groups?id=eq." + encodeURIComponent(groupId),
            {
              method: "PATCH",
              headers: buildSupabaseHeaders({
                "Content-Type": "application/json",
                Prefer: "return=representation",
              }),
              body: JSON.stringify({
                group_name: derivedGroupName,
                primary_contact: payload.contact || "",
                attending: isAttending,
                notes: combinedNotes,
              }),
            }
          );
          const patched = patchRes.ok ? await patchRes.json() : [];
          if (!Array.isArray(patched) || !patched.length) {
            groupId = "";
          } else {
            await fetch(
              SUPABASE_URL + "/rest/v1/rsvp_guests?group_id=eq." + encodeURIComponent(groupId),
              {
                method: "DELETE",
                headers: buildSupabaseHeaders(),
              }
            );
          }
        }

        if (!groupId) {
          const grpRes = await fetch(SUPABASE_URL + "/rest/v1/rsvp_groups", {
            method: "POST",
            headers: buildSupabaseHeaders({
              "Content-Type": "application/json",
              Prefer: "return=representation",
            }),
            body: JSON.stringify({
              group_name: derivedGroupName,
              primary_contact: payload.contact || "",
              attending: isAttending,
              notes: combinedNotes,
            }),
          });
          if (grpRes.ok) {
            const grpRows = await grpRes.json();
            const grpRow = Array.isArray(grpRows) ? grpRows[0] : grpRows;
            if (grpRow && grpRow.id) groupId = grpRow.id;
          }
        }

        if (groupId) {
          payload.supabaseGroupId = groupId;
          await fetch(SUPABASE_URL + "/rest/v1/rsvp_guests", {
            method: "POST",
            headers: buildSupabaseHeaders({
              "Content-Type": "application/json",
            }),
            body: JSON.stringify(
              allGuests.map(function (g) {
                return {
                  group_id: groupId,
                  full_name: g.full_name,
                  is_primary: g.is_primary,
                  dietary: g.dietary,
                  table_id: null,
                };
              })
            ),
          });
        }
      } catch (e) {
        // Still save locally so confirmation succeeds smoothly
      }
    }

    // 1b. Optional live Google Sheets Apps Script webhook (CORS-safe text/plain)
    if (GOOGLE_SHEETS_WEBHOOK_URL) {
      try {
        const dietNames = {
          none: "Standard",
          vegetarian: "Vegetarian",
          halal: "Halal / No Pork",
          seafood: "Seafood Allergy",
          kids: "Kids Meal / Baby Chair",
          other: "Special Diet",
        };
        await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            mode: "append_rsvp",
            submittedAt: payload.submittedAt,
            groupName: derivedGroupName,
            attending: isAttending,
            contact: payload.contact || "",
            notes: combinedNotes,
            guests: allGuests.map(function (g) {
              return {
                full_name: g.full_name,
                dietary: g.dietary,
                dietaryLabel: dietNames[g.dietary] || g.dietary || "Standard",
              };
            }),
          }),
        });
      } catch (e) {
        // Non-blocking: Supabase already saved the RSVP
      }
    }

    // 2. Also sync into shared localStorage so admin.html picks up this consolidated party immediately
    try {
      const existingRaw = localStorage.getItem(ADMIN_GROUPS_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const list = Array.isArray(existing) ? existing : [];
      const localGroupId = payload.localGroupId || "rsvp-grp-" + Date.now().toString(36);
      payload.localGroupId = localGroupId;

      const filtered = list.filter(function (g) {
        return g && g.id !== localGroupId;
      });
      filtered.unshift({
        id: localGroupId,
        group_name: derivedGroupName,
        primary_contact: payload.contact || "",
        attending: isAttending,
        notes: combinedNotes,
        created_at: payload.submittedAt,
        guests: allGuests.map(function (g, idx) {
          return {
            id: localGroupId + "-m" + idx,
            group_id: localGroupId,
            full_name: g.full_name,
            is_primary: g.is_primary,
            dietary: g.dietary,
            table_id: null,
          };
        }),
      });
      localStorage.setItem(ADMIN_GROUPS_KEY, JSON.stringify(filtered));
    } catch (e) {
      // ignore storage errors
    }
  }

  try {
    const saved = localStorage.getItem(RSVP_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.firstName && parsed.lastName) {
        populateFormFromData(parsed);
        showConfirmation(parsed);
      }
    }
  } catch (e) {
    // ignore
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
    const sideEl = document.getElementById("rsvp-side");
    const side = sideEl ? sideEl.value.trim() : "";
    const attendance = document.getElementById("rsvp-attending-yes").checked
      ? "attending"
      : "declining";
    const hasParty = document.getElementById("plus-one-yes").checked;
    const groupName = rsvpGroupNameInput ? rsvpGroupNameInput.value.trim() : "";
    const dietaryCode = document.getElementById("rsvp-dietary").value;
    const dietaryDetail = rsvpDietaryDetailInput ? rsvpDietaryDetailInput.value.trim() : "";
    const dietary = composeDietaryValue(dietaryCode, dietaryDetail);
    const note = document.getElementById("rsvp-note").value.trim();

    if (!firstName || !lastName) {
      rsvpError.textContent = t("rsvp.errName");
      rsvpError.classList.add("is-visible");
      return;
    }

    if (!side) {
      rsvpError.textContent = t("rsvp.errSide");
      rsvpError.classList.add("is-visible");
      if (sideEl) sideEl.focus();
      return;
    }

    if (attendance === "attending" && (dietaryCode === "allergy" || dietaryCode === "other") && !dietaryDetail) {
      rsvpError.textContent = t("rsvp.errDietDetail");
      rsvpError.classList.add("is-visible");
      if (rsvpDietaryDetailInput) rsvpDietaryDetailInput.focus();
      return;
    }

    const members = [];
    let missingMemberDetailEl = null;
    if (attendance === "attending" && hasParty && rsvpPartyMembersEl) {
      Array.from(rsvpPartyMembersEl.querySelectorAll(".party-member-row")).forEach(function (row) {
        const mName = row.querySelector(".js-party-member-name").value.trim();
        const mDietCode = row.querySelector(".js-party-member-diet").value;
        const mDetailEl = row.querySelector(".js-party-member-diet-detail");
        const mDietDetail = mDetailEl ? mDetailEl.value.trim() : "";
        if (mName) {
          if ((mDietCode === "allergy" || mDietCode === "other") && !mDietDetail && !missingMemberDetailEl) {
            missingMemberDetailEl = mDetailEl;
          }
          members.push({ name: mName, dietary: composeDietaryValue(mDietCode, mDietDetail) });
        }
      });

      if (!members.length) {
        rsvpError.textContent = t("rsvp.errPartner");
        rsvpError.classList.add("is-visible");
        return;
      }

      if (missingMemberDetailEl) {
        rsvpError.textContent = t("rsvp.errDietDetail");
        rsvpError.classList.add("is-visible");
        missingMemberDetailEl.focus();
        return;
      }
    }

    const payload = {
      localGroupId: lastSavedRsvp && lastSavedRsvp.localGroupId ? lastSavedRsvp.localGroupId : "",
      supabaseGroupId:
        lastSavedRsvp && lastSavedRsvp.supabaseGroupId ? lastSavedRsvp.supabaseGroupId : "",
      firstName: firstName,
      lastName: lastName,
      contact: contact,
      side: side,
      attendance: attendance,
      groupName: attendance === "attending" && hasParty ? groupName : "",
      members: attendance === "attending" && hasParty ? members : [],
      dietary: attendance === "attending" ? dietary : "none",
      note: note,
      submittedAt: new Date().toISOString(),
    };

    rsvpSubmitBtn.disabled = true;
    try {
      await saveRsvpToSupabaseOrAdminLocal(payload);
      if (RSVP_ENDPOINT) {
        await fetch(RSVP_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
      }
    } catch (err) {
      // Fall back gracefully
    } finally {
      rsvpSubmitBtn.disabled = false;
    }

    try {
      localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      // ignore
    }

    trackVercelEvent("rsvp_submit", {
      status: payload.attendance,
      guests: payload.attendance === "attending" ? 1 + (payload.members ? payload.members.length : 0) : 0,
      dietary: payload.dietary || "none",
    });

    showConfirmation(payload);
  });

  // --------------------------------------------------------------------------
  // 10. Public Wishes Wall (Anonymous by Default · Supabase Sync Ready)
  // --------------------------------------------------------------------------
  const WISHES_STORAGE_KEY = "seahyi_charlene_wishes_v1";
  const STARTER_WISHES = [
    {
      id: "seed-1",
      author: "",
      anonymous: true,
      messageEn:
        "Wishing you both a lifetime of adventures, matching bucket hats, and endless laughter together.",
      messageZh: "祝你们一生相伴，继续携手走遍世界各地，永远开心甜蜜！",
      date: "Dec 2026",
      dateZh: "2026年12月",
    },
    {
      id: "seed-2",
      author: "",
      anonymous: true,
      messageEn:
        "So happy to celebrate this next chapter with Seah Yi & Charlene. Counting down the days to June 2027!",
      messageZh: "好开心能见证 Seah Yi 和 Charlene 迈入人生新阶段，期待 2027年6月相聚举杯！",
      date: "Dec 2026",
      dateZh: "2026年12月",
    },
    {
      id: "seed-3",
      author: "Your Friends",
      authorZh: "挚友们",
      anonymous: false,
      messageEn:
        "May your home always be filled with warmth, kindness, and good coffee. Congratulations!",
      messageZh: "愿你们的小家永远充满温暖、爱与欢笑，新婚快乐、百年好合！",
      date: "Dec 2026",
      dateZh: "2026年12月",
    },
  ];

  const wishForm = document.getElementById("wish-form");
  const wishAnonCheckbox = document.getElementById("wish-anon-checkbox");
  const wishNameField = document.getElementById("wish-name-field");
  const wishAuthorInput = document.getElementById("wish-author-input");
  const wishMessageInput = document.getElementById("wish-message-input");
  const wishError = document.getElementById("wish-error");
  const wishFeedback = document.getElementById("wish-feedback");
  const wishesGrid = document.getElementById("wishes-grid");
  const wishesCountEl = document.getElementById("wishes-count");

  const wishPhotoDropzone = document.getElementById("wish-photo-dropzone");
  const wishPhotoInput = document.getElementById("wish-photo-input");
  const wishPhotoEmpty = document.getElementById("wish-photo-empty");
  const wishPhotoPreview = document.getElementById("wish-photo-preview");
  const wishPhotoPreviewImg = document.getElementById("wish-photo-preview-img");
  const wishPhotoRemoveBtn = document.getElementById("wish-photo-remove-btn");
  const wishLightbox = document.getElementById("wish-lightbox");
  const wishLightboxImg = document.getElementById("wish-lightbox-img");
  const wishLightboxQuote = document.getElementById("wish-lightbox-quote");
  const wishLightboxAuthor = document.getElementById("wish-lightbox-author");
  const wishLightboxClose = document.getElementById("wish-lightbox-close");

  const HIDDEN_WISH_IDS = new Set([
    "35804b79-ac3f-4e1e-92dd-9972e0bc361c", // Duplicate Anonymous wish (Celine (Yu Ni Gugu) & Family reposted with name)
    "d8c0f92a-e529-45df-b599-8d24f26f5d37", // Duplicate double-tap wish by Quenna
    "a4a88917-17eb-487f-a09d-18cfb69aa60e", // Duplicate Anonymous wish (Lip Mong & Ena reposted with name)
  ]);

  const WISH_PHOTO_OVERRIDES = {
    "2d825199-ae43-4102-af85-e00511ac79a7": "assets/images/wish-julie.jpg?v=2",
  };

  let wishesList = [];
  let hasPostedWish = false;
  let isSubmittingWish = false;
  let pendingWishPhoto = "";
  let activeWishFilter = "all";

  function parseWishMessage(raw) {
    const str = String(raw || "");
    const match = str.match(/__PHOTO__(data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+)__ENDPHOTO__/);
    if (!match) return { text: str, photo: "" };
    const cleanText = str.replace(match[0], "").trim();
    return { text: cleanText, photo: match[1] };
  }

  function encodeWishMessage(text, photoDataUrl) {
    const clean = String(text || "").trim();
    if (!photoDataUrl) return clean;
    return clean + "\n__PHOTO__" + photoDataUrl + "__ENDPHOTO__";
  }

  function compressWishPhoto(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onerror = function () {
        reject(new Error("Read failed"));
      };
      reader.onload = function () {
        const img = new Image();
        img.onerror = function () {
          reject(new Error("Image decode failed"));
        };
        img.onload = function () {
          const maxDim = 1200;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function setPendingWishPhoto(dataUrl) {
    pendingWishPhoto = dataUrl || "";
    if (!wishPhotoEmpty || !wishPhotoPreview || !wishPhotoPreviewImg) return;
    if (pendingWishPhoto) {
      wishPhotoPreviewImg.src = pendingWishPhoto;
      wishPhotoEmpty.hidden = true;
      wishPhotoPreview.hidden = false;
    } else {
      wishPhotoPreviewImg.src = "";
      wishPhotoPreview.hidden = true;
      wishPhotoEmpty.hidden = false;
      if (wishPhotoInput) wishPhotoInput.value = "";
    }
  }

  if (wishPhotoDropzone && wishPhotoInput) {
    wishPhotoDropzone.addEventListener("click", function (event) {
      if (event.target.closest("#wish-photo-remove-btn")) return;
      wishPhotoInput.click();
    });
    wishPhotoDropzone.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        wishPhotoInput.click();
      }
    });
    wishPhotoInput.addEventListener("change", async function () {
      const file = wishPhotoInput.files && wishPhotoInput.files[0];
      if (!file) return;
      try {
        const compressed = await compressWishPhoto(file);
        setPendingWishPhoto(compressed);
      } catch (e) {
        setPendingWishPhoto("");
      }
    });
  }

  if (wishPhotoRemoveBtn) {
    wishPhotoRemoveBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      setPendingWishPhoto("");
    });
  }

  function openWishLightbox(photoUrl, quoteText, authorText) {
    if (!wishLightbox || !wishLightboxImg) return;
    trackVercelEvent("wish_photo_view");
    wishLightboxImg.src = photoUrl;
    if (wishLightboxQuote) wishLightboxQuote.textContent = "“" + quoteText + "”";
    if (wishLightboxAuthor) wishLightboxAuthor.textContent = authorText;
    wishLightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeWishLightbox() {
    if (!wishLightbox) return;
    wishLightbox.hidden = true;
    document.body.style.overflow = "";
  }

  if (wishLightboxClose) {
    wishLightboxClose.addEventListener("click", closeWishLightbox);
  }
  if (wishLightbox) {
    wishLightbox.addEventListener("click", function (event) {
      if (event.target === wishLightbox) closeWishLightbox();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !wishLightbox.hidden) closeWishLightbox();
    });
  }

  document.querySelectorAll(".js-wish-filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeWishFilter = btn.getAttribute("data-wish-filter") || "all";
      document.querySelectorAll(".js-wish-filter").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      renderWishes();
    });
  });

  function loadLocalWishes() {
    try {
      const stored = localStorage.getItem(WISHES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          wishesList = parsed
            .filter(function (item) {
              return (
                item &&
                !String(item.id || "").startsWith("seed-") &&
                !HIDDEN_WISH_IDS.has(String(item.id || ""))
              );
            })
            .map(function (item) {
              const override = WISH_PHOTO_OVERRIDES[String(item.id || "")];
              return override ? Object.assign({}, item, { photo: override }) : item;
            });
          return;
        }
      }
    } catch (e) {
      // ignore
    }
    wishesList = [];
  }

  function saveLocalWishes() {
    try {
      localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishesList));
    } catch (e) {
      // ignore quota errors when photos are cached
    }
  }

  function syncAnonField() {
    const isAnon = wishAnonCheckbox.checked;
    wishNameField.hidden = isAnon;
    if (!isAnon) {
      wishAuthorInput.focus();
    }
  }

  wishAnonCheckbox.addEventListener("change", syncAnonField);

  function renderWishes() {
    if (!wishesGrid) return;
    if (hasPostedWish && wishFeedback) {
      wishFeedback.textContent = t("wishes.posted");
    }

    const filtered = wishesList.filter(function (item) {
      const hasPhoto = Boolean(item.photo);
      if (activeWishFilter === "photo") return hasPhoto;
      if (activeWishFilter === "text") return !hasPhoto;
      return true;
    });

    const count = filtered.length;
    wishesCountEl.textContent =
      count === 1
        ? t("wishes.countSingular")
        : t("wishes.countPlural").replace("{n}", String(count));

    if (filtered.length === 0) {
      const emptyCopy = wishesList.length === 0 ? t("wishes.emptyAll") : t("wishes.emptyFilter");
      wishesGrid.innerHTML =
        '<div class="wish-empty-state">' +
        '<p class="wish-empty-state__copy">' +
        escapeHtml(emptyCopy) +
        "</p>" +
        "</div>";
      return;
    }

    wishesGrid.innerHTML = filtered
      .map(function (item) {
        const msg =
          item.message ||
          (currentLang === "zh" ? item.messageZh || item.messageEn : item.messageEn || item.messageZh);
        const authorLabel =
          item.anonymous || !item.author
            ? t("wishes.anonymous")
            : currentLang === "zh" && item.authorZh
              ? item.authorZh
              : item.author;
        const dateLabel = item.isNew
          ? t("wishes.justNow")
          : currentLang === "zh" && item.dateZh
            ? item.dateZh
            : item.date || "";

        const photoHtml = item.photo
          ? '<button type="button" class="wish-card__photo-btn js-wish-photo-open" data-wish-id="' +
            escapeHtml(String(item.id)) +
            '" aria-label="View photograph">' +
            '<img src="' +
            item.photo +
            '" alt="Photograph shared by ' +
            escapeHtml(authorLabel) +
            '" loading="lazy" />' +
            "</button>"
          : "";

        return (
          '<article class="wish-card' +
          (item.photo ? " wish-card--photo" : "") +
          '">' +
          photoHtml +
          '<p class="wish-card__quote">&ldquo;' +
          escapeHtml(msg) +
          "&rdquo;</p>" +
          '<div class="wish-card__meta">' +
          '<span class="wish-card__author">&mdash; ' +
          escapeHtml(authorLabel) +
          "</span>" +
          "<span>" +
          escapeHtml(dateLabel) +
          "</span>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    wishesGrid.querySelectorAll(".js-wish-photo-open").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-wish-id");
        const found = wishesList.find(function (w) {
          return String(w.id) === String(id);
        });
        if (!found || !found.photo) return;
        const authorLabel =
          found.anonymous || !found.author ? t("wishes.anonymous") : found.author;
        openWishLightbox(found.photo, found.message || "", authorLabel);
      });
    });
  }

  async function fetchRemoteWishes() {
    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      try {
        const hdrs = buildSupabaseHeaders({ Accept: "application/json" });
        const [res, hiddenRes] = await Promise.all([
          fetch(SUPABASE_URL + "/rest/v1/wishes?select=*&order=created_at.desc&limit=100", {
            headers: hdrs,
          }),
          fetch(
            SUPABASE_URL + "/rest/v1/table_labels?table_id=eq.__hidden_wishes_v1&select=label",
            { headers: hdrs }
          ).catch(function () {
            return null;
          }),
        ]);
        if (hiddenRes && hiddenRes.ok) {
          try {
            const hRows = await hiddenRes.json();
            if (Array.isArray(hRows) && hRows[0] && hRows[0].label) {
              const parsedHidden = JSON.parse(hRows[0].label);
              if (Array.isArray(parsedHidden)) {
                HIDDEN_WISH_IDS.clear();
                parsedHidden.forEach(function (id) {
                  HIDDEN_WISH_IDS.add(String(id));
                });
              }
            }
          } catch (hErr) {
            // keep default hidden list
          }
        }
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows)) {
            wishesList = rows
              .filter(function (r) {
                return r && !HIDDEN_WISH_IDS.has(String(r.id || ""));
              })
              .map(function (r) {
              const parsed = parseWishMessage(r.message);
              return {
                id: r.id,
                author: r.is_anonymous ? "" : r.author || "",
                anonymous: Boolean(r.is_anonymous),
                message: parsed.text,
                photo: WISH_PHOTO_OVERRIDES[String(r.id || "")] || parsed.photo,
                date: r.created_at
                  ? new Date(r.created_at).toLocaleDateString("en-SG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "",
              };
            });
            saveLocalWishes();
            renderWishes();
            return;
          }
        }
      } catch (e) {
        // Fall back quietly
      }
    }

    if (!WISHES_ENDPOINT) return;
    try {
      const res = await fetch(WISHES_ENDPOINT, { headers: { Accept: "application/json" } });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        wishesList = data;
        saveLocalWishes();
        renderWishes();
      }
    } catch (e) {
      // Fall back quietly to local wishes
    }
  }

  wishForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (isSubmittingWish) return;
    wishError.textContent = "";
    wishError.classList.remove("is-visible");
    wishFeedback.textContent = "";

    const msg = wishMessageInput.value.trim();
    const isAnon = wishAnonCheckbox.checked;
    const author = isAnon ? "" : wishAuthorInput.value.trim();
    const photoData = pendingWishPhoto;

    if (!msg) {
      wishError.textContent = t("wishes.errEmpty");
      wishError.classList.add("is-visible");
      return;
    }

    isSubmittingWish = true;
    const submitBtn = wishForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    const newWish = {
      id: "wish-" + Date.now(),
      author: author,
      anonymous: isAnon || !author,
      message: msg,
      photo: photoData,
      date: new Date().toLocaleDateString("en-SG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      isNew: true,
    };

    try {
      if (SUPABASE_URL && SUPABASE_ANON_KEY) {
        try {
          await fetch(SUPABASE_URL + "/rest/v1/wishes", {
            method: "POST",
            headers: buildSupabaseHeaders({
              "Content-Type": "application/json",
            }),
            body: JSON.stringify({
              author: newWish.anonymous ? "Anonymous" : newWish.author,
              is_anonymous: newWish.anonymous,
              message: encodeWishMessage(newWish.message, newWish.photo),
            }),
          });
        } catch (e) {
          // Still save locally so guest sees their wish immediately
        }
      } else if (WISHES_ENDPOINT) {
        try {
          await fetch(WISHES_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(newWish),
          });
        } catch (e) {
          // Still save locally so guest sees their wish immediately
        }
      }

      wishesList.unshift(newWish);
      saveLocalWishes();
      renderWishes();

      trackVercelEvent("wish_post", {
        has_photo: Boolean(newWish.photo),
        anonymous: Boolean(newWish.anonymous),
      });

      wishMessageInput.value = "";
      wishAuthorInput.value = "";
      wishAnonCheckbox.checked = false;
      wishNameField.hidden = false;
      setPendingWishPhoto("");
      hasPostedWish = true;
      wishFeedback.textContent = t("wishes.posted");
    } finally {
      isSubmittingWish = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  loadLocalWishes();
  fetchRemoteWishes();

  // --------------------------------------------------------------------------
  // 7b. Couture Porcelain & Antique-Gold Wax-Seal Envelope Reveal
  // --------------------------------------------------------------------------
  (function initEnvelopeReveal() {
    const overlay = document.getElementById("envelope-overlay");
    const envBox = document.getElementById("envelope-box");
    const waxBtn = document.getElementById("envelope-wax-btn");
    const skipBtn = document.getElementById("envelope-skip-btn");
    if (!overlay || !envBox || !waxBtn) return;

    const ENV_KEY = "seahlene_env_opened_v6";
    let alreadyOpened = false;
    try {
      alreadyOpened = sessionStorage.getItem(ENV_KEY) === "1";
    } catch (e) {
      alreadyOpened = false;
    }

    // Skip immediately if returning in same session or arriving via a deep section hash (other than #welcome)
    const h = (window.location.hash || "").toLowerCase();
    const isDeepHash = h.length > 1 && h !== "#welcome";
    if (alreadyOpened || isDeepHash) {
      overlay.hidden = true;
      return;
    }

    document.body.style.overflow = "hidden";
    let opening = false;

    function finishReveal() {
      try {
        sessionStorage.setItem(ENV_KEY, "1");
      } catch (e) {
        // ignore
      }
      overlay.classList.add("is-done");
      document.body.style.overflow = "";
      setTimeout(function () {
        overlay.hidden = true;
      }, 850);
    }

    waxBtn.addEventListener("click", function () {
      if (opening) return;
      opening = true;
      trackVercelEvent("envelope_open");
      waxBtn.classList.add("is-pressing");
      setTimeout(function () {
        waxBtn.classList.remove("is-pressing");
        waxBtn.classList.add("is-broken");
      }, 120);
      setTimeout(function () {
        envBox.classList.add("is-open");
      }, 300);
      setTimeout(finishReveal, 1320);
    });

    if (skipBtn) {
      skipBtn.addEventListener("click", function () {
        if (opening) return;
        opening = true;
        trackVercelEvent("envelope_skip");
        finishReveal();
      });
    }
  })();

  // --------------------------------------------------------------------------
  // 8. "Who's More Likely To..." Live Guest Poll (Synced via Supabase)
  // --------------------------------------------------------------------------
  const POLL_STORAGE_KEY = "seahyi_charlene_poll_my_votes_v1";
  const POLL_REMOTE_KEY = "__poll_votes_v1";
  const POLL_QUESTIONS = [
    { id: "q1", en: "Who will cry first during the march-in?", zh: "进场时谁会先感动落泪？" },
    { id: "q2", en: "Who takes longer to get ready?", zh: "谁出门准备得更久？" },
    { id: "q3", en: "Who is always planning the next holiday?", zh: "谁最爱策划下一次旅行？" },
    { id: "q4", en: "Who usually wins an argument?", zh: "吵架时通常谁会赢？" },
    { id: "q5", en: "Who is the better cook?", zh: "谁的厨艺更好？" },
  ];

  const pollListEl = document.getElementById("couple-poll-list");
  let pollTallies = {};
  let myPollVotes = {};

  POLL_QUESTIONS.forEach(function (q) {
    pollTallies[q.id] = { sy: 0, ch: 0 };
  });

  try {
    myPollVotes = JSON.parse(localStorage.getItem(POLL_STORAGE_KEY) || "{}") || {};
  } catch (e) {
    myPollVotes = {};
  }

  async function fetchPollTallies() {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
    try {
      const res = await fetch(
        SUPABASE_URL + "/rest/v1/table_labels?select=label&table_id=eq." + encodeURIComponent(POLL_REMOTE_KEY),
        { headers: buildSupabaseHeaders() }
      );
      if (!res.ok) return;
      const rows = await res.json();
      if (rows && rows[0] && rows[0].label) {
        const parsed = JSON.parse(rows[0].label);
        if (parsed && typeof parsed === "object") {
          POLL_QUESTIONS.forEach(function (q) {
            if (parsed[q.id]) {
              pollTallies[q.id] = {
                sy: Math.max(0, Number(parsed[q.id].sy) || 0),
                ch: Math.max(0, Number(parsed[q.id].ch) || 0),
              };
            }
          });
        
  // Games Hub Tabs (Poll | Quiz | Chibi)
  document.querySelectorAll(".js-game-tab").forEach(function (tabBtn) {
    tabBtn.addEventListener("click", function () {
      const target = tabBtn.getAttribute("data-game-tab");
      document.querySelectorAll(".js-game-tab").forEach(function (b) {
        b.setAttribute("aria-selected", String(b.getAttribute("data-game-tab") === target));
      });
      document.querySelectorAll(".js-game-panel").forEach(function (panel) {
        panel.hidden = panel.id !== "game-panel-" + target;
      });
    });
  });

  renderCouplePoll();
        }
      }
    } catch (e) {
      // ignore offline
    }
  }

  async function savePollTallies() {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
    try {
      await fetch(SUPABASE_URL + "/rest/v1/table_labels", {
        method: "POST",
        headers: buildSupabaseHeaders({
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        }),
        body: JSON.stringify([
          {
            table_id: POLL_REMOTE_KEY,
            label: JSON.stringify(pollTallies),
            updated_at: new Date().toISOString(),
          },
        ]),
      });
    } catch (e) {
      // ignore
    }
  }

  function renderCouplePoll() {
    if (!pollListEl) return;
    const isZh = currentLang === "zh";
    pollListEl.innerHTML = POLL_QUESTIONS.map(function (q) {
      const pick = myPollVotes[q.id] || "";
      const tally = pollTallies[q.id] || { sy: 0, ch: 0 };
      const total = tally.sy + tally.ch;
      const syPct = total ? Math.round((tally.sy / total) * 100) : 50;
      const chPct = total ? 100 - syPct : 50;

      const barsHtml = pick
        ? '<div class="poll-bars">' +
          '<div class="poll-bar-track">' +
          '<div class="poll-bar-sy" style="width:' + syPct + '%"></div>' +
          '<div class="poll-bar-ch" style="width:' + chPct + '%"></div>' +
          "</div>" +
          '<div class="poll-bar-meta">' +
          "<span>Seah Yi " + syPct + "%</span>" +
          "<span>" + total + (isZh ? " 票" : total === 1 ? " vote" : " votes") + "</span>" +
          "<span>Charlene " + chPct + "%</span>" +
          "</div>" +
          "</div>"
        : "";

      return (
        '<div class="poll-item">' +
        '<p class="poll-item__q">' + (isZh ? q.zh : q.en) + "</p>" +
        '<div class="poll-item__btns">' +
        '<button type="button" class="poll-btn js-poll-vote' +
        (pick === "sy" ? " is-picked" : "") +
        '" data-qid="' + q.id + '" data-choice="sy">Seah Yi</button>' +
        '<button type="button" class="poll-btn js-poll-vote' +
        (pick === "ch" ? " is-picked" : "") +
        '" data-qid="' + q.id + '" data-choice="ch">Charlene</button>' +
        "</div>" +
        barsHtml +
        "</div>"
      );
    }).join("");
  }

  if (pollListEl) {
    pollListEl.addEventListener("click", function (event) {
      const btn = event.target.closest(".js-poll-vote");
      if (!btn) return;
      const qid = btn.getAttribute("data-qid");
      const choice = btn.getAttribute("data-choice");
      if (!qid || (choice !== "sy" && choice !== "ch")) return;

      const prev = myPollVotes[qid];
      if (prev === choice) return;

      if (!pollTallies[qid]) pollTallies[qid] = { sy: 0, ch: 0 };
      if (prev === "sy" || prev === "ch") {
        pollTallies[qid][prev] = Math.max(0, pollTallies[qid][prev] - 1);
      }
      pollTallies[qid][choice] += 1;
      myPollVotes[qid] = choice;

      try {
        localStorage.setItem(POLL_STORAGE_KEY, JSON.stringify(myPollVotes));
      } catch (e) {
        // ignore
      }
      renderCouplePoll();
      savePollTallies();
    });
  }

  // --------------------------------------------------------------------------
  // 9. Mini Couple Trivia Quiz (Edit questions & answers easily right here!)
  // --------------------------------------------------------------------------
  const COUPLE_TRIVIA = [
    {
      q: { en: "Where were Seah Yi & Charlene’s mountain pre-wedding photos taken?", zh: "Seah Yi 和 Charlene 的雪山婚纱照是在哪里拍摄的？" },
      options: [
        { en: "Swiss Alps, Switzerland", zh: "瑞士阿尔卑斯山" },
        { en: "Yunnan snow mountains, China", zh: "中国云南雪山" },
        { en: "Queenstown, New Zealand", zh: "新西兰皇后镇" },
        { en: "Hokkaido, Japan", zh: "日本北海道" },
      ],
      answer: 1,
      note: { en: "Spot on! Shot beneath the dramatic snow-capped peaks and golden alpine meadows.", zh: "答对啦！在壮丽的雪山与金色高山草甸拍摄的。" },
    },
    {
      q: { en: "Which ballroom at Andaz by Hyatt is hosting the wedding banquet?", zh: "婚宴将在新加坡安达仕酒店的哪一间宴会厅举行？" },
      options: [
        { en: "The Glasshouse (Level 3)", zh: "The Glasshouse（3楼）" },
        { en: "Mr. Stork Rooftop (Level 39)", zh: "Mr. Stork 顶楼（39楼）" },
        { en: "Alley on 25 (Level 25)", zh: "Alley on 25（25楼）" },
        { en: "Studio 1 (Level 2)", zh: "Studio 1（2楼）" },
      ],
      answer: 0,
      note: { en: "Yes — The Glasshouse on Level 3, surrounded by floor-to-ceiling glass and greenery!", zh: "没错！就在3楼充满自然采光与绿意的 The Glasshouse！" },
    },
    {
      q: { en: "What is the couple’s wedding date?", zh: "两人的大喜之日是哪一天？" },
      options: [
        { en: "Saturday, 12 June 2027", zh: "2027年6月12日（星期六）" },
        { en: "Sunday, 20 June 2027", zh: "2027年6月20日（星期日）" },
        { en: "Saturday, 12 July 2027", zh: "2027年7月12日（星期六）" },
        { en: "Saturday, 6 June 2027", zh: "2027年6月6日（星期六）" },
      ],
      answer: 0,
      note: { en: "Saturday, 12 June 2027 — don’t forget to mark your calendar!", zh: "2027年6月12日星期六，记得留好时间哦！" },
    },
    {
      q: { en: "Which iconic vehicle joined them for their sunrise proposal shoot?", zh: "在日出求婚大片中一起出镜的是哪款经典座驾？" },
      options: [
        { en: "A vintage red convertible", zh: "复古红色敞篷车" },
        { en: "A white Mercedes G-Wagon", zh: "白色奔驰大G越野车" },
        { en: "A classic Vespa scooter", zh: "经典伟士牌踏板车" },
        { en: "A yellow campervan", zh: "黄色露营车" },
      ],
      answer: 1,
      note: { en: "A white G-Wagon — complete with roof-rack sunset photos!", zh: "白色大G越野车，还在车顶拍了超美的雪山大片！" },
    },
    {
      q: { en: "What is the couple’s fun portmanteau nickname?", zh: "两人名字合起来的甜蜜昵称是什么？" },
      options: [
        { en: "CharSeah", zh: "CharSeah" },
        { en: "Seahlene", zh: "Seahlene" },
        { en: "YiChar", zh: "YiChar" },
        { en: "SeahChar", zh: "SeahChar" },
      ],
      answer: 1,
      note: { en: "Seahlene — even the website URL is seahlene.love!", zh: "Seahlene —— 连婚礼网站网址都是 seahlene.love！" },
    },
  ];

  const triviaBoxEl = document.getElementById("couple-trivia-box");
  let triviaIndex = 0;
  let triviaScore = 0;
  let triviaPicked = null;

  function renderCoupleTrivia() {
    if (!triviaBoxEl) return;
    const isZh = currentLang === "zh";

    if (triviaIndex >= COUPLE_TRIVIA.length) {
      const badge =
        triviaScore === COUPLE_TRIVIA.length
          ? isZh ? "绝对铁杆亲友！" : "True Inner Circle!"
          : triviaScore >= 3
          ? isZh ? "超级懂他们！" : "Certified Bestie!"
          : isZh ? "婚礼上多聊聊吧！" : "Time to Catch Up at Dinner!";
      triviaBoxEl.innerHTML =
        '<div class="trivia-score-card">' +
        '<div class="trivia-score-num">' + triviaScore + " / " + COUPLE_TRIVIA.length + "</div>" +
        '<h4 class="trivia-score-badge">' + badge + "</h4>" +
        '<p class="trivia-score-copy">' +
        (isZh ? "感谢参与！6月12日我们安达仕见！" : "Thanks for playing — see you at Andaz by Hyatt on 12 June 2027!") +
        "</p>" +
        '<button type="button" class="btn btn--outline js-trivia-restart">' +
        (isZh ? "再玩一次" : "Play Again") +
        "</button>" +
        "</div>";
      return;
    }

    const item = COUPLE_TRIVIA[triviaIndex];
    const optsHtml = item.options
      .map(function (opt, idx) {
        let cls = "trivia-opt-btn js-trivia-opt";
        if (triviaPicked !== null) {
          if (idx === item.answer) cls += " is-correct";
          else if (idx === triviaPicked) cls += " is-wrong";
        }
        return (
          '<button type="button" class="' +
          cls +
          '" data-idx="' +
          idx +
          '"' +
          (triviaPicked !== null ? " disabled" : "") +
          ">" +
          (isZh ? opt.zh : opt.en) +
          "</button>"
        );
      })
      .join("");

    const feedbackHtml =
      triviaPicked !== null
        ? '<div class="trivia-feedback">' +
          (isZh ? item.note.zh : item.note.en) +
          "</div>" +
          '<div class="trivia-nav">' +
          '<button type="button" class="btn btn--primary js-trivia-next">' +
          (triviaIndex === COUPLE_TRIVIA.length - 1
            ? isZh ? "查看总分" : "See My Score"
            : isZh ? "下一题 →" : "Next Question →") +
          "</button>" +
          "</div>"
        : "";

    triviaBoxEl.innerHTML =
      '<div class="trivia-progress">' +
      "<span>" + (isZh ? "第 " + (triviaIndex + 1) + " / " + COUPLE_TRIVIA.length + " 题" : "Question " + (triviaIndex + 1) + " of " + COUPLE_TRIVIA.length) + "</span>" +
      "<span>" + (isZh ? "得分：" : "Score: ") + triviaScore + "</span>" +
      "</div>" +
      '<h4 class="trivia-question">' + (isZh ? item.q.zh : item.q.en) + "</h4>" +
      '<div class="trivia-options">' + optsHtml + "</div>" +
      feedbackHtml;
  }

  if (triviaBoxEl) {
    triviaBoxEl.addEventListener("click", function (event) {
      const optBtn = event.target.closest(".js-trivia-opt");
      if (optBtn && triviaPicked === null) {
        const idx = parseInt(optBtn.getAttribute("data-idx"), 10);
        triviaPicked = idx;
        if (idx === COUPLE_TRIVIA[triviaIndex].answer) triviaScore += 1;
        renderCoupleTrivia();
        return;
      }
      if (event.target.closest(".js-trivia-next")) {
        triviaIndex += 1;
        triviaPicked = null;
        renderCoupleTrivia();
        return;
      }
      if (event.target.closest(".js-trivia-restart")) {
        triviaIndex = 0;
        triviaScore = 0;
        triviaPicked = null;
        renderCoupleTrivia();
      }
    });
  }

  renderCouplePoll();
  fetchPollTallies();
  renderCoupleTrivia();

  // Apply initial language (populates wishes, map labels, and all text cleanly)
  applyLanguage(currentLang);
})();
