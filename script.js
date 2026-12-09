/* ==========================================================================
   Seah Yi & Charlene — Wedding Website Interactivity
   Bilingual (EN/ZH) · Dual Maps (Leaflet 2D + MapLibre 3D) · Wishes Wall
   Countdown · Calendar (.ics) · Accordion · Lightbox · RSVP
   ========================================================================== */

(function () {
  "use strict";

  // Optional external backends (leave blank for client-side localStorage mode):
  // Paste a Google Apps Script Web App URL or Supabase/Firebase REST endpoint
  // so RSVPs and public wishes sync live across all visitors.
  const RSVP_ENDPOINT = "";
  const WISHES_ENDPOINT = "";

  // --------------------------------------------------------------------------
  // 1. Bilingual Translations (English & Simplified Chinese - Singapore)
  // --------------------------------------------------------------------------
  const TRANSLATIONS = {
    en: {
      pageTitle: "Seah Yi & Charlene | 12 June 2027 · Andaz Singapore",
      skip: "Skip to content",
      "nav.welcome": "Welcome",
      "nav.couple": "The Couple",
      "nav.schedule": "Schedule",
      "nav.moments": "Moments",
      "nav.faq": "General Info",
      "nav.faqFull": "General Information",
      "nav.wishes": "Wishes",
      "nav.rsvp": "RSVP",
      "nav.mobileRsvp": "RSVP by 12 March 2027",
      "hero.eyebrow": "You Are Warmly Invited",
      "hero.date": "Saturday, 12 June 2027",
      "hero.venuePrefix": "Andaz Singapore",
      "hero.rsvpCta": "RSVP Now",
      "hero.scheduleCta": "View Schedule",
      "hero.deadline": "Kindly respond by 12 March 2027",
      "hero.captionVenue": "Andaz Singapore",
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
      "schedule.eyebrow": "The Wedding Day",
      "schedule.title": "Schedule & Venue",
      "schedule.subtitle": "Join us at Andaz Singapore for an afternoon of cocktails, dining, and celebration.",
      "schedule.cocktailTitle": "Cocktail Reception",
      "schedule.cocktailVenue": "Reception Area, Level 3 · Andaz Singapore",
      "schedule.cocktailDesc":
        "Arrive early to mingle with loved ones, enjoy pre-lunch drinks and light refreshments, and capture photos with us before the ballroom doors open.",
      "schedule.banquetTitle": "Wedding Banquet",
      "schedule.banquetVenue": "The Glasshouse, Level 3 · Andaz Singapore",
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
      "map.postalPh": "Your postal code",
      "map.routeBtn": "Route",
      "map.engine2d": "3D Satellite",
      "map.engine3d": "3D City",
      "map.venuePill": "Andaz Singapore · Bugis",
      "map.openMapsPill": "Open in Maps ↗",
      "map.focusOverview": "Overview",
      "map.focusVenue": "Andaz Lobby",
      "map.focusMrt": "Bugis MRT",
      "map.focusParking": "Car Park",
      "map.legendWalk": "Sheltered MRT Linkway",
      "map.legendDrive": "Car Park Approach",
      "map.pinVenue": "Andaz Singapore",
      "map.pinVenueDesc":
        "5 Fraser Street, Singapore 189354 · Main Lobby drop-off. Take the lifts to Level 3 for the Reception Area & The Glasshouse.",
      "map.pinMrt": "Bugis MRT (Exit D)",
      "map.pinMrtDesc":
        "EW12 / DT14 · Follow the sheltered underground linkway through DUO Galleria straight into Andaz Singapore (~3 min walk).",
      "map.pinParking": "DUO Car Park",
      "map.pinParkingDesc":
        "Second basement entrance along Fraser Street — connects directly to the Andaz Singapore lift lobby.",
      "map.pinHospital": "Raffles Hospital Turn-In",
      "map.pinHospitalDesc":
        "Landmark on North Bridge Road — turn onto Fraser Street at this corner to reach the DUO car park.",
      "venue.eyebrow": "Getting There",
      "venue.name": "Andaz Singapore, by Hyatt",
      "venue.mrtTitle": "By MRT",
      "venue.mrtDesc":
        "Bugis MRT Station (EW12 / DT14), Exit D — follow the sheltered underground linkway through DUO Galleria directly to Andaz Singapore.",
      "venue.carTitle": "By Car & Parking",
      "venue.carDesc":
        "Turn onto Fraser Street from North Bridge Road near Raffles Hospital and enter the DUO basement car park via the second entrance for direct lift lobby access.",
      "venue.grabTitle": "By Taxi or Grab",
      "venue.grabPrefix": "Drop off at Andaz Singapore Main Lobby,",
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
      "transit.step3Title": "Andaz Singapore",
      "transit.step3Desc": "Take the lifts up to Level 3 for the Reception Area & The Glasshouse.",
      "transit.step3Foot": "Reception Area · The Glasshouse",
      "gallery.eyebrow": "Snapshots",
      "gallery.title": "Moments Together",
      "gallery.subtitle": "A few favourite memories along the way to forever. Click any photograph to enlarge.",
      "gallery.cap0": "Under the green canopy",
      "gallery.cap1": "Golden evening lights",
      "gallery.cap2": "Off on another adventure",
      "gallery.view": "View",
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
        "Parking is available at DUO. To access Fraser Street, turn from North Bridge Road at the corner near Raffles Hospital. Continue along Fraser Street and enter the car park through the second basement entrance, which leads directly to the lift lobby of Andaz Singapore.",
      "faq.a3b":
        "Please check with our reception desk on Level 3 regarding complimentary parking coupons on the day.",
      "faq.q4": "How do I get there by MRT or Grab?",
      "faq.a4a":
        "By MRT: Alight at Bugis MRT Station (East-West Line EW12 / Downtown Line DT14) and take Exit D. Follow the sheltered underground walkway through DUO Galleria straight into Andaz Singapore.",
      "faq.a4bPrefix": "By Taxi or Grab: Set your destination to Andaz Singapore,",
      "faq.q5": "What is the dress code?",
      "faq.a5":
        "Formal Attire — lounge suits, cocktail dresses, or evening gowns. As The Glasshouse is air-conditioned, you may wish to bring a light shawl or jacket.",
      "faq.q6": "Are dietary restrictions accommodated?",
      "faq.a6":
        "Yes, of course. Please indicate any allergies or dietary preferences (such as vegetarian or halal / no pork, no lard menus) in the RSVP form below so we can arrange your meal with the Andaz culinary team.",
      "faq.q7": "Who should I contact if I have questions?",
      "faq.a7":
        "If your plans change or you have any questions about the celebration, please feel free to reach out directly to Seah Yi or Charlene.",
      "rsvp.eyebrow": "Kindly Respond by 12 March 2027",
      "rsvp.title": "RSVP",
      "rsvp.subtitle":
        "We would be honoured to celebrate with you on Saturday, 12 June 2027 at Andaz Singapore.",
      "rsvp.firstName": "First Name",
      "rsvp.firstNamePh": "e.g. Wei Lin",
      "rsvp.lastName": "Last Name",
      "rsvp.lastNamePh": "e.g. Tan",
      "rsvp.contact": "Phone or Email",
      "rsvp.contactOpt": "(for wedding updates)",
      "rsvp.contactPh": "+65 9123 4567 or you@example.com",
      "rsvp.attendingQ": "Will you be attending?",
      "rsvp.acceptTitle": "Joyfully Accepts",
      "rsvp.acceptSub": "Can’t wait to celebrate",
      "rsvp.declineTitle": "Regretfully Declines",
      "rsvp.declineSub": "Sending love from afar",
      "rsvp.plusOneQ": "Are you bringing a spouse or partner?",
      "rsvp.justMe": "Just Me",
      "rsvp.oneGuest": "1 guest",
      "rsvp.withPartner": "Yes, with Spouse / Partner",
      "rsvp.twoGuests": "2 guests",
      "rsvp.partnerName": "Spouse / Partner’s Name",
      "rsvp.partnerNamePh": "Full name",
      "rsvp.partnerDietary": "Partner’s Dietary Needs",
      "rsvp.yourDietary": "Your Dietary Requirements",
      "rsvp.noteLabel": "Notes & Allergies",
      "rsvp.optional": "(optional)",
      "rsvp.notePh": "Any specific allergies or seating notes for the couple...",
      "rsvp.submit": "Send RSVP",
      "rsvp.saveDay": "Save Wedding Day (.ics)",
      "rsvp.updateBtn": "Update Response",
      "rsvp.errName": "Please enter both your first and last name.",
      "rsvp.errPartner": "Please enter your spouse or partner’s name.",
      "rsvp.confirmYesTitle": "We Can’t Wait to Celebrate, {name}!",
      "rsvp.confirmYesSub": "Your RSVP for Saturday, 12 June 2027 at Andaz Singapore has been saved.",
      "rsvp.confirmNoTitle": "Thank You for Letting Us Know, {name}",
      "rsvp.confirmNoSub": "We will miss having you there, and we truly appreciate your warm wishes.",
      "rsvp.summaryGuest": "Guest",
      "rsvp.summaryResp": "Response",
      "rsvp.summaryPartner": "Spouse / Partner",
      "rsvp.summaryDiet": "Dietary Needs",
      "rsvp.summaryNote": "Note",
      "diet.none": "No dietary restrictions",
      "diet.veg": "Vegetarian",
      "diet.halal": "Halal / No Pork, No Lard",
      "diet.seafood": "Seafood Allergy",
      "diet.other": "Other (please specify in notes below)",
      "wishes.eyebrow": "Digital Guestbook",
      "wishes.title": "Wishes for the Couple",
      "wishes.subtitle":
        "Leave a blessing, toast, or favourite memory for Seah Yi & Charlene. Wishes are anonymous by default, or add your name if you’d like.",
      "wishes.composerTitle": "Leave a Wish",
      "wishes.composerSub": "Share a warm note to brighten their wedding countdown.",
      "wishes.anonTitle": "Post anonymously",
      "wishes.anonHint": "On by default — switch off to sign your name",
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
      "footer.meta": "Seah Yi & Charlene · 12 June 2027 · Andaz Singapore",
    },
    zh: {
      pageTitle: "Seah Yi & Charlene 婚礼请柬 | 2027年6月12日 · 新加坡安达仕酒店",
      skip: "跳至主要内容",
      "nav.welcome": "欢迎",
      "nav.couple": "新人介绍",
      "nav.schedule": "婚礼流程",
      "nav.moments": "甜蜜瞬间",
      "nav.faq": "温馨提示",
      "nav.faqFull": "温馨提示",
      "nav.wishes": "祝福墙",
      "nav.rsvp": "出席回复",
      "nav.mobileRsvp": "立即回复出席 · RSVP",
      "hero.eyebrow": "诚挚邀请您见证我们的幸福",
      "hero.date": "2027年6月12日（星期六）",
      "hero.venuePrefix": "新加坡安达仕酒店 Andaz Singapore",
      "hero.rsvpCta": "立即回复出席",
      "hero.scheduleCta": "查看婚礼流程",
      "hero.deadline": "敬请于 2027年3月12日 前回复",
      "hero.captionVenue": "新加坡安达仕酒店",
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
      "schedule.eyebrow": "婚礼当天",
      "schedule.title": "婚礼流程与交通指南",
      "schedule.subtitle": "诚邀您莅临新加坡安达仕酒店，共赴鸡尾酒招待会与午宴庆典。",
      "schedule.cocktailTitle": "鸡尾酒招待会",
      "schedule.cocktailVenue": "3楼迎宾区 Reception Area · 新加坡安达仕酒店",
      "schedule.cocktailDesc":
        "欢迎提前到场与亲友寒暄小聚，享用午宴前饮品与茶点，并在宴会厅开门前与我们合影留念。",
      "schedule.banquetTitle": "婚宴午宴",
      "schedule.banquetVenue": "3楼 The Glasshouse 宴会厅 · 新加坡安达仕酒店",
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
      "map.postalPh": "输入您的新加坡邮编",
      "map.routeBtn": "导航",
      "map.engine2d": "3D 卫星",
      "map.engine3d": "3D 城市",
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
      "venue.name": "新加坡安达仕酒店 (Andaz Singapore)",
      "venue.mrtTitle": "乘搭地铁（MRT）",
      "venue.mrtDesc":
        "搭乘地铁至武吉士站（Bugis MRT，EW12 / DT14）由 D 出口出站，沿 DUO Galleria 室内有盖通道即可直达新加坡安达仕酒店。",
      "venue.carTitle": "自驾与停车",
      "venue.carDesc":
        "沿桥北路（North Bridge Road）行至莱佛士医院（Raffles Hospital）转角处转入 Fraser Street，继续前行并由第二个地下入口驶入 DUO 停车场，电梯可直达酒店大堂。",
      "venue.grabTitle": "德士或 Grab",
      "venue.grabPrefix": "请于新加坡安达仕酒店正门大堂下车，地址：",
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
      "transit.step3Title": "新加坡安达仕酒店",
      "transit.step3Desc": "乘搭电梯至 3 楼，即可抵达迎宾区与 The Glasshouse 宴会厅。",
      "transit.step3Foot": "3楼迎宾区 · The Glasshouse",
      "gallery.eyebrow": "光影记忆",
      "gallery.title": "甜蜜瞬间",
      "gallery.subtitle": "记录我们一路走来的点滴回忆。点击任意照片可放大欣赏。",
      "gallery.cap0": "绿荫下的温柔拥抱",
      "gallery.cap1": "璀璨灯火夜",
      "gallery.cap2": "携手奔赴下一场旅程",
      "gallery.view": "放大",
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
        "酒店旁 DUO 大厦设有地下停车场。请沿桥北路（North Bridge Road）驶至莱佛士医院转角处转入 Fraser Street，继续直行并从第二个地下停车场入口进入，电梯可直达安达仕酒店大堂。",
      "faq.a3b": "婚礼当天可向 3楼 接待处咨询免费停车券相关安排。",
      "faq.q4": "乘搭地铁或 Grab 怎么去最方便？",
      "faq.a4a":
        "地铁（MRT）：乘搭东西线（EW12）或市区线（DT14）至武吉士站（Bugis MRT），从 D 出口经 DUO Galleria 室内有盖连道直达安达仕酒店，风雨无阻。",
      "faq.a4bPrefix": "德士 / Grab：请将下车点设为新加坡安达仕酒店（Andaz Singapore），地址：",
      "faq.q5": "婚礼着装要求是什么？",
      "faq.a5":
        "正式礼服（Formal Attire）—— 西装套装、鸡尾酒裙或优雅晚礼服皆宜。The Glasshouse 室内冷气较足，建议准备一件轻便披肩或外套。",
      "faq.q6": "可以安排素食、清真或过敏餐食吗？",
      "faq.a6":
        "当然可以！请在下方出席回复中注明您的饮食需求（如素食、清真/无猪肉无猪油，或海鲜等食物过敏），我们将提前请酒店厨师团队为您单独准备。",
      "faq.q7": "如果有其他问题可以联系谁？",
      "faq.a7": "如行程有变动或对婚礼有任何疑问，欢迎随时直接联系 Seah Yi 或 Charlene。",
      "rsvp.eyebrow": "请于 2027年3月12日 前回复",
      "rsvp.title": "出席回复 · RSVP",
      "rsvp.subtitle": "期待于 2027年6月12日（星期六）在新加坡安达仕酒店与您相聚。",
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
      "rsvp.plusOneQ": "是否携配偶或伴侣同行？",
      "rsvp.justMe": "仅我一人",
      "rsvp.oneGuest": "1 位宾客",
      "rsvp.withPartner": "是，携配偶 / 伴侣同行",
      "rsvp.twoGuests": "2 位宾客",
      "rsvp.partnerName": "配偶 / 伴侣姓名",
      "rsvp.partnerNamePh": "请输入伴侣姓名",
      "rsvp.partnerDietary": "伴侣饮食需求",
      "rsvp.yourDietary": "您的饮食需求",
      "rsvp.noteLabel": "备注与过敏说明",
      "rsvp.optional": "（选填）",
      "rsvp.notePh": "如有特别过敏源或座位需求，请在此注明...",
      "rsvp.submit": "提交出席回复",
      "rsvp.saveDay": "保存婚礼日程 (.ics)",
      "rsvp.updateBtn": "修改回复",
      "rsvp.errName": "请填写您的名字与姓氏。",
      "rsvp.errPartner": "请填写您配偶或伴侣的姓名。",
      "rsvp.confirmYesTitle": "期待与您相见，{name}！",
      "rsvp.confirmYesSub": "已记录您于 2027年6月12日 新加坡安达仕酒店的出席回复。",
      "rsvp.confirmNoTitle": "感谢您的回复，{name}",
      "rsvp.confirmNoSub": "很遗憾您无法到场，由衷感谢您的温暖祝福。",
      "rsvp.summaryGuest": "宾客姓名",
      "rsvp.summaryResp": "出席状态",
      "rsvp.summaryPartner": "同行伴侣",
      "rsvp.summaryDiet": "饮食需求",
      "rsvp.summaryNote": "备注",
      "diet.none": "无特别忌口",
      "diet.veg": "素食（Vegetarian）",
      "diet.halal": "清真 / 无猪肉无猪油（Halal / No Pork, No Lard）",
      "diet.seafood": "海鲜过敏（Seafood Allergy）",
      "diet.other": "其他（请在下方备注说明）",
      "wishes.eyebrow": "线上祝福册",
      "wishes.title": "新人祝福墙",
      "wishes.subtitle":
        "写下对 Seah Yi & Charlene 的祝福或回忆。默认匿名发送，您也可以选择署上姓名。",
      "wishes.composerTitle": "写下您的祝福",
      "wishes.composerSub": "一句温暖的话语，都是给新人最珍贵的礼物。",
      "wishes.anonTitle": "匿名发送",
      "wishes.anonHint": "默认开启 —— 关闭即可填写您的姓名",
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
      "footer.meta": "Seah Yi & Charlene · 2027年6月12日 · 新加坡安达仕酒店",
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
    if (lastSavedRsvp && !rsvpConfirmation.hidden) {
      showConfirmation(lastSavedRsvp);
    }
  }

  document.querySelectorAll(".js-lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLanguage(btn.getAttribute("data-lang"));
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

  function updateCountdown() {
    const diff = weddingTimestamp - Date.now();
    if (diff <= 0) {
      cdDays.textContent = "00";
      cdHours.textContent = "00";
      cdMins.textContent = "00";
      cdSecs.textContent = "00";
      return;
    }
    cdDays.textContent = String(Math.floor(diff / (1000 * 60 * 60 * 24)));
    cdHours.textContent = pad(Math.floor((diff / (1000 * 60 * 60)) % 24));
    cdMins.textContent = pad(Math.floor((diff / (1000 * 60)) % 60));
    cdSecs.textContent = pad(Math.floor((diff / 1000) % 60));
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

  let activeMapMode = "satellite"; // "satellite" (tilted 3D satellite hybrid) | "city" (tilted 3D ivory city)
  let maplibreMap = null;
  let maplibreMarkers = {};
  let maplibreReady = false;
  let vectorBaseLayerIds = [];
  let symbolLayerDefaults = [];
  let extrusionLayerIds = [];

  function buildVenuePinHtml() {
    return (
      '<div class="venue-pin" aria-label="Andaz Singapore">' +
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

  function buildPinHtml(lm) {
    if (lm.type === "venue") {
      return buildVenuePinHtml();
    }
    const shortCode = lm.type === "mrt" ? "M" : lm.type === "parking" ? "P" : "H";
    return (
      '<div class="landmark-dot landmark-dot--' +
      lm.type +
      '" title="' +
      escapeHtml(t(lm.titleKey)) +
      '" aria-label="' +
      escapeHtml(t(lm.titleKey)) +
      '">' +
      shortCode +
      "</div>"
    );
  }

  function buildPopupHtml(lm) {
    return (
      '<div class="map-popup-title">' +
      t(lm.titleKey) +
      '</div><p class="map-popup-desc">' +
      t(lm.descKey) +
      "</p>"
    );
  }

  function getOverviewCamera() {
    const isNarrow = maplibreContainer && maplibreContainer.clientWidth < 520;
    return {
      center: isNarrow ? [103.85765, 1.30025] : [103.85755, 1.30025],
      zoom: isNarrow ? 16.2 : 16.8,
      pitch: 56,
      bearing: -24,
    };
  }

  function applyMapMode(mode) {
    activeMapMode = mode === "city" ? "city" : "satellite";

    document.querySelectorAll(".js-map-mode").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-mode") === activeMapMode));
    });

    if (!maplibreMap || !maplibreReady) return;

    const isSat = activeMapMode === "satellite";

    // Show/hide Esri Satellite raster layer
    if (maplibreMap.getLayer("satellite-basemap")) {
      maplibreMap.setLayoutProperty("satellite-basemap", "visibility", isSat ? "visible" : "none");
    }

    // Hide flat vector land/road/water layers in Satellite mode so tilted aerial imagery shines cleanly
    vectorBaseLayerIds.forEach(function (id) {
      try {
        maplibreMap.setLayoutProperty(id, "visibility", isSat ? "none" : "visible");
      } catch (e) {
        // ignore
      }
    });

    // Style 3D building extrusions: subtle translucent 3D depth over satellite, solid ivory in 3D City
    extrusionLayerIds.forEach(function (id) {
      try {
        maplibreMap.setPaintProperty(id, "fill-extrusion-color", isSat ? "#f4efe4" : "#edeae3");
        maplibreMap.setPaintProperty(id, "fill-extrusion-opacity", isSat ? 0.24 : 0.9);
      } catch (e) {
        // ignore
      }
    });

    // Crisp white road & place labels with dark halo over Satellite; restore original dark labels in 3D City
    symbolLayerDefaults.forEach(function (item) {
      try {
        if (isSat) {
          maplibreMap.setPaintProperty(item.id, "text-color", "#ffffff");
          maplibreMap.setPaintProperty(item.id, "text-halo-color", "rgba(16, 20, 14, 0.88)");
          maplibreMap.setPaintProperty(item.id, "text-halo-width", 1.6);
        } else {
          if (item.textColor !== undefined) {
            maplibreMap.setPaintProperty(item.id, "text-color", item.textColor);
          }
          if (item.haloColor !== undefined) {
            maplibreMap.setPaintProperty(item.id, "text-halo-color", item.haloColor);
          }
          if (item.haloWidth !== undefined) {
            maplibreMap.setPaintProperty(item.id, "text-halo-width", item.haloWidth);
          }
        }
      } catch (e) {
        // ignore
      }
    });

    // Route line contrast tailored to each backdrop
    if (maplibreMap.getLayer("route-walk")) {
      maplibreMap.setPaintProperty("route-walk", "line-color", isSat ? "#4ade80" : "#009645");
    }
    if (maplibreMap.getLayer("route-drive")) {
      maplibreMap.setPaintProperty("route-drive", "line-color", isSat ? "#e5c47b" : "#c9a15a");
    }
  }

  function initMapLibreMap() {
    if (maplibreMap || !maplibreContainer) return;
    if (typeof maplibregl === "undefined") {
      maplibreContainer.innerHTML =
        '<div class="map-fallback-msg">3D Map library is loading or unavailable. Click "Open in Maps" below for directions.</div>';
      return;
    }

    try {
      const cam = getOverviewCamera();
      maplibreMap = new maplibregl.Map({
        container: "maplibre-map",
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: cam.center,
        zoom: cam.zoom,
        pitch: cam.pitch,
        bearing: cam.bearing,
        minPitch: 25,
        maxPitch: 68,
        attributionControl: false,
        antialias: true,
      });

      maplibreMap.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

      maplibreMap.on("load", function () {
        maplibreReady = true;

        const styleLayers = maplibreMap.getStyle().layers || [];
        let firstOverlayId = null;

        styleLayers.forEach(function (layer) {
          if (layer.type === "fill-extrusion") {
            extrusionLayerIds.push(layer.id);
            if (!firstOverlayId) firstOverlayId = layer.id;
          } else if (layer.type === "symbol") {
            if (!firstOverlayId) firstOverlayId = layer.id;
            const paint = layer.paint || {};
            symbolLayerDefaults.push({
              id: layer.id,
              textColor: paint["text-color"],
              haloColor: paint["text-halo-color"],
              haloWidth: paint["text-halo-width"],
            });
          } else if (
            layer.type === "background" ||
            layer.type === "fill" ||
            layer.type === "line" ||
            layer.type === "hillshade"
          ) {
            vectorBaseLayerIds.push(layer.id);
          }
        });

        // Add Esri World Imagery satellite raster tiles draped in 3D beneath buildings & street labels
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
            paint: {
              "raster-contrast": 0.06,
              "raster-saturation": -0.06,
            },
          },
          firstOverlayId || undefined
        );

        // Add sheltered MRT walking link & Fraser St car park route lines
        maplibreMap.addSource("wedding-routes", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                properties: { kind: "walk" },
                geometry: {
                  type: "LineString",
                  coordinates: WALK_ROUTE.map(function (p) {
                    return [p[1], p[0]];
                  }),
                },
              },
              {
                type: "Feature",
                properties: { kind: "drive" },
                geometry: {
                  type: "LineString",
                  coordinates: DRIVE_ROUTE.map(function (p) {
                    return [p[1], p[0]];
                  }),
                },
              },
            ],
          },
        });

        maplibreMap.addLayer(
          {
            id: "route-walk",
            type: "line",
            source: "wedding-routes",
            filter: ["==", ["get", "kind"], "walk"],
            paint: {
              "line-color": "#4ade80",
              "line-width": 3.5,
              "line-dasharray": [2, 2],
            },
          },
          firstOverlayId || undefined
        );

        maplibreMap.addLayer(
          {
            id: "route-drive",
            type: "line",
            source: "wedding-routes",
            filter: ["==", ["get", "kind"], "drive"],
            paint: {
              "line-color": "#e5c47b",
              "line-width": 4,
            },
          },
          firstOverlayId || undefined
        );

        // Add custom cream-gold venue pin + compact circular arrival landmark dots
        Object.keys(LANDMARKS).forEach(function (key) {
          const lm = LANDMARKS[key];
          const el = document.createElement("div");
          el.innerHTML = buildPinHtml(lm);
          const popup = new maplibregl.Popup({
            offset: lm.type === "venue" ? 64 : 18,
            maxWidth: "255px",
          }).setHTML(buildPopupHtml(lm));
          const marker = new maplibregl.Marker({
            element: el.firstElementChild,
            anchor: lm.type === "venue" ? "bottom" : "center",
          })
            .setLngLat([lm.lng, lm.lat])
            .setPopup(popup)
            .addTo(maplibreMap);
          maplibreMarkers[key] = marker;
        });

        // Apply initial 3D Satellite Hybrid mode
        applyMapMode(activeMapMode);
      });

      maplibreMap.on("error", function () {
        // Keep graceful UX without throwing uncaught errors
      });
    } catch (err) {
      maplibreContainer.innerHTML =
        '<div class="map-fallback-msg">WebGL 3D map is not supported in this browser. Click "Open in Maps" below for directions.</div>';
    }
  }

  function refreshMapLanguage() {
    if (maplibreMap && maplibreReady) {
      Object.keys(LANDMARKS).forEach(function (key) {
        const lm = LANDMARKS[key];
        const marker = maplibreMarkers[key];
        if (!marker) return;
        const el = marker.getElement();
        if (lm.type !== "venue" && el) {
          el.setAttribute("title", t(lm.titleKey));
          el.setAttribute("aria-label", t(lm.titleKey));
        }
        if (marker.getPopup()) marker.getPopup().setHTML(buildPopupHtml(lm));
      });
    }
  }

  // Floating Get Directions by Postal Code Form
  const mapDirectionsForm = document.getElementById("map-directions-form");
  const mapPostalInput = document.getElementById("map-postal-input");
  if (mapDirectionsForm && mapPostalInput) {
    mapDirectionsForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const raw = mapPostalInput.value.trim();
      const dest = encodeURIComponent("Andaz Singapore, 5 Fraser Street, Singapore 189354");
      let url = "https://www.google.com/maps/dir/?api=1&destination=" + dest;
      if (raw) {
        const originText = /^\d{6}$/.test(raw) ? "Singapore " + raw : raw;
        url += "&origin=" + encodeURIComponent(originText);
      }
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  // Unified Floating + / - / Reset Angle Controls
  const mapZoomInBtn = document.getElementById("map-zoom-in");
  const mapZoomOutBtn = document.getElementById("map-zoom-out");
  const mapResetAngleBtn = document.getElementById("map-reset-angle");
  if (mapZoomInBtn && mapZoomOutBtn) {
    mapZoomInBtn.addEventListener("click", function () {
      if (maplibreMap) maplibreMap.zoomIn({ duration: 300 });
    });
    mapZoomOutBtn.addEventListener("click", function () {
      if (maplibreMap) maplibreMap.zoomOut({ duration: 300 });
    });
  }
  if (mapResetAngleBtn) {
    mapResetAngleBtn.addEventListener("click", function () {
      focusLandmark("overview");
    });
  }

  function focusLandmark(target) {
    document.querySelectorAll(".js-map-focus").forEach(function (chip) {
      const isActive = chip.getAttribute("data-focus") === target;
      chip.classList.toggle("is-active", isActive);
      chip.setAttribute("aria-pressed", String(isActive));
    });

    if (!maplibreMap) return;

    Object.keys(maplibreMarkers).forEach(function (k) {
      const p = maplibreMarkers[k].getPopup();
      if (p && p.isOpen()) p.remove();
    });

    if (target === "overview") {
      const cam = getOverviewCamera();
      maplibreMap.flyTo({
        center: cam.center,
        zoom: cam.zoom,
        pitch: cam.pitch,
        bearing: cam.bearing,
        duration: 850,
      });
    } else if (LANDMARKS[target]) {
      const lm = LANDMARKS[target];
      maplibreMap.flyTo({
        center: [lm.lng, lm.lat],
        zoom: 17.7,
        pitch: 60,
        bearing: target === "parking" ? -38 : target === "mrt" ? -12 : -22,
        duration: 850,
      });
      if (maplibreMarkers[target]) maplibreMarkers[target].togglePopup();
    }
  }

  document.querySelectorAll(".js-map-mode").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyMapMode(btn.getAttribute("data-mode"));
    });
  });

  document.querySelectorAll(".js-map-focus").forEach(function (chip) {
    chip.addEventListener("click", function () {
      focusLandmark(chip.getAttribute("data-focus"));
    });
  });

  // Initialize tilted 3D Satellite Hybrid map immediately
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
      location: "Reception Area, Level 3, Andaz Singapore, 5 Fraser Street, Singapore 189354",
      description:
        "Cocktail Reception for Seah Yi & Charlene's Wedding. Attire: Formal Attire. Nearest MRT: Bugis (Exit D via DUO Galleria).",
    },
    banquet: {
      filename: "seah-yi-and-charlene-wedding-banquet.ics",
      summary: "Seah Yi & Charlene — Wedding Banquet",
      dtStart: "20270612T040000Z",
      dtEnd: "20270612T073000Z",
      location: "The Glasshouse, Level 3, Andaz Singapore, 5 Fraser Street, Singapore 189354",
      description:
        "Wedding Lunch Banquet for Seah Yi & Charlene. Doors open at 11:45. Attire: Formal Attire.",
    },
    full: {
      filename: "seah-yi-and-charlene-wedding.ics",
      summary: "Seah Yi & Charlene's Wedding",
      dtStart: "20270612T030000Z",
      dtEnd: "20270612T073000Z",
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
  // 7. General Information (FAQ Accordion)
  // --------------------------------------------------------------------------
  document.querySelectorAll(".faq-trigger").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const panel = document.getElementById(trigger.getAttribute("aria-controls"));
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!isExpanded));
      panel.classList.toggle("is-open", !isExpanded);
    });
  });

  // --------------------------------------------------------------------------
  // 8. Gallery Lightbox
  // --------------------------------------------------------------------------
  const galleryPhotos = [
    {
      src: "assets/images/couple-garden.jpg",
      alt: "Seah Yi and Charlene embracing and smiling beneath lush green trees by a quiet canal",
      captionKey: "gallery.cap0",
    },
    {
      src: "assets/images/couple-hero.jpg",
      alt: "Seah Yi and Charlene smiling in front of a glowing evening pavilion",
      captionKey: "gallery.cap1",
    },
    {
      src: "assets/images/couple-travel.jpg",
      alt: "Seah Yi and Charlene on a high-speed train platform wearing matching bucket hats",
      captionKey: "gallery.cap2",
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

  document.querySelectorAll(".js-lightbox-trigger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openLightbox(parseInt(btn.getAttribute("data-index"), 10) || 0);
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
  // 9. Interactive RSVP Form
  // --------------------------------------------------------------------------
  const RSVP_STORAGE_KEY = "seahyi_charlene_rsvp_v1";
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
  let lastSavedRsvp = null;

  function syncConditionalFields() {
    const isAttending = document.getElementById("rsvp-attending-yes").checked;
    const hasPlusOne = document.getElementById("plus-one-yes").checked;
    attendingDetails.hidden = !isAttending;
    partnerBlock.hidden = !(isAttending && hasPlusOne);
  }

  document.querySelectorAll('input[name="attendance"], input[name="plusOne"]').forEach(function (r) {
    r.addEventListener("change", syncConditionalFields);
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
      if (data.plusOne === "yes" && data.partnerName) {
        rows.push(
          "<p><strong>" +
            t("rsvp.summaryPartner") +
            ":</strong> " +
            escapeHtml(data.partnerName) +
            " (" +
            escapeHtml(data.partnerDietary) +
            ")</p>"
        );
      }
      rows.push(
        "<p><strong>" + t("rsvp.summaryDiet") + ":</strong> " + escapeHtml(data.dietary) + "</p>"
      );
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
    const attendance = document.getElementById("rsvp-attending-yes").checked
      ? "attending"
      : "declining";
    const plusOne = document.getElementById("plus-one-yes").checked ? "yes" : "no";
    const partnerName = document.getElementById("partner-name").value.trim();
    const partnerDietary = document.getElementById("partner-dietary").value;
    const dietary = document.getElementById("rsvp-dietary").value;
    const note = document.getElementById("rsvp-note").value.trim();

    if (!firstName || !lastName) {
      rsvpError.textContent = t("rsvp.errName");
      rsvpError.classList.add("is-visible");
      return;
    }

    if (attendance === "attending" && plusOne === "yes" && !partnerName) {
      rsvpError.textContent = t("rsvp.errPartner");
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
      try {
        const res = await fetch(RSVP_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed");
      } catch (err) {
        rsvpSubmitBtn.disabled = false;
      } finally {
        rsvpSubmitBtn.disabled = false;
      }
    }

    try {
      localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      // ignore
    }

    showConfirmation(payload);
  });

  // --------------------------------------------------------------------------
  // 10. Public Wishes Wall (Anonymous by Default)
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

  let wishesList = [];
  let hasPostedWish = false;

  function loadLocalWishes() {
    try {
      const stored = localStorage.getItem(WISHES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const seedMap = {};
          STARTER_WISHES.forEach(function (s) {
            seedMap[s.id] = s;
          });
          wishesList = parsed.map(function (item) {
            return seedMap[item.id] ? Object.assign({}, seedMap[item.id], item, seedMap[item.id]) : item;
          });
          return;
        }
      }
    } catch (e) {
      // ignore
    }
    wishesList = STARTER_WISHES.slice();
  }

  function saveLocalWishes() {
    try {
      localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishesList));
    } catch (e) {
      // ignore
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
    const count = wishesList.length;
    wishesCountEl.textContent =
      count === 1
        ? t("wishes.countSingular")
        : t("wishes.countPlural").replace("{n}", String(count));

    wishesGrid.innerHTML = wishesList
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

        return (
          '<article class="wish-card">' +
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
  }

  async function fetchRemoteWishes() {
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
    wishError.textContent = "";
    wishError.classList.remove("is-visible");
    wishFeedback.textContent = "";

    const msg = wishMessageInput.value.trim();
    const isAnon = wishAnonCheckbox.checked;
    const author = isAnon ? "" : wishAuthorInput.value.trim();

    if (!msg) {
      wishError.textContent = t("wishes.errEmpty");
      wishError.classList.add("is-visible");
      return;
    }

    const newWish = {
      id: "wish-" + Date.now(),
      author: author,
      anonymous: isAnon || !author,
      message: msg,
      date: new Date().toLocaleDateString("en-SG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      isNew: true,
    };

    if (WISHES_ENDPOINT) {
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

    wishMessageInput.value = "";
    wishAuthorInput.value = "";
    wishAnonCheckbox.checked = true;
    wishNameField.hidden = true;
    hasPostedWish = true;
    wishFeedback.textContent = t("wishes.posted");
  });

  loadLocalWishes();
  fetchRemoteWishes();

  // Apply initial language (populates wishes, map labels, and all text cleanly)
  applyLanguage(currentLang);
})();
