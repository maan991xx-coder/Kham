/* Tadweer — the data model for "تدوير صناعي" in North Al Sharqiyah.
   Plain data + small helpers, no DOM. Everything marked demo:true is an example (shown with the tag "مثال").

   ⚠ PLACEHOLDER: WhatsApp number of the team. Replace with the real number (international format, digits only)
   before showing the site to anyone. */
const TD_WA_NUMBER = "96890000000"; // PLACEHOLDER — not a real number

(function () {
  "use strict";
  const { L, store } = TDL;

  /* ---------- the truth counter: filled by the team during the 8-week field pilot ----------
     Edit these numbers by hand as the pilot goes. They start at zero on purpose. */
  const TRUTH = { sites: 0, tonnes: 0, requests: 0, loads: 0, updated: "" };

  /* ---------- the six wilayat of North Al Sharqiyah (schematic map coordinates) ---------- */
  const WIL = [
    { k: "MUD", ar: "المضيبي", en: "Al Mudhaibi", noteAr: "ومعها سناو", noteEn: "incl. Sinaw", x: 120, y: 205 },
    { k: "IBR", ar: "إبراء", en: "Ibra", x: 330, y: 150 },
    { k: "DIM", ar: "دماء والطائيين", en: "Dima Wa Al Taiyyin", x: 380, y: 55 },
    { k: "QAB", ar: "القابل", en: "Al Qabil", x: 420, y: 215 },
    { k: "BID", ar: "بدية", en: "Bidiyah", x: 500, y: 290 },
    { k: "WBK", ar: "وادي بني خالد", en: "Wadi Bani Khalid", x: 535, y: 165 }
  ];
  const SINAW = { ar: "سناو", en: "Sinaw", x: 70, y: 285 };
  const wil = (k) => WIL.find((w) => w.k === k) || WIL[0];
  const wilName = (k) => L(wil(k).ar, wil(k).en);

  /* approximate road km between wilayat centres (to be checked with local drivers) */
  const ROADS = [["MUD", "IBR", 55], ["IBR", "DIM", 55], ["IBR", "QAB", 25], ["QAB", "BID", 25], ["QAB", "WBK", 65], ["BID", "WBK", 55]];
  const LOCAL_KM = 15; // a haul inside the same wilayat
  const _km = {};
  function km(a, b) {
    if (a === b) return LOCAL_KM;
    const key = [a, b].sort().join("");
    if (_km[key] != null) return _km[key];
    const d = {}; WIL.forEach((w) => (d[w.k] = Infinity)); d[a] = 0;
    const done = new Set();
    while (done.size < WIL.length) {
      let u = null; WIL.forEach((w) => { if (!done.has(w.k) && (u == null || d[w.k] < d[u])) u = w.k; });
      if (u == null || d[u] === Infinity) break; done.add(u);
      ROADS.forEach(([x, y, w]) => { const v = x === u ? y : y === u ? x : null; if (v && d[u] + w < d[v]) d[v] = d[u] + w; });
    }
    return (_km[key] = d[b]);
  }

  /* ---------- transport: priced per trip (estimate, to be updated from a survey of 5 local truck owners) ---------- */
  const TRUCK_T = 20; // a typical tipper load
  const BANDS = [
    { k: "near", max: 20, trip: 25, ar: "أقل من 20 كم", en: "Under 20 km" },
    { k: "mid", max: 50, trip: 40, ar: "20–50 كم", en: "20–50 km" },
    { k: "far", max: Infinity, trip: 60, ar: "أكثر من 50 كم", en: "Over 50 km", plus: true }
  ];
  const round5 = (x) => Math.round(x / 5) * 5;
  function trip(d) {
    const b = BANDS.find((x) => d <= x.max);
    const price = b.k === "far" ? Math.max(60, round5(d * 1.1)) : b.trip;
    const verdict = d <= 35 ? "ok" : d <= 50 ? "edge" : "far";
    return { km: d, band: b, price, perT: price / TRUCK_T, verdict };
  }

  /* ---------- fixed fees (proposed). No subscriptions, no percentage, nothing per tonne. ---------- */
  const FEES = [
    { k: "listing", omr: 5, ar: "عرض مادة موثّق", en: "Verified listing", perAr: "لكل عرض", perEn: "per listing", whyAr: "نزور الموقع، نصوّر الكومة، نسجّل الموقع (GPS)، ونقدّر الكمية.", whyEn: "We visit, photograph the pile, record GPS and estimate the quantity." },
    { k: "cert", omr: 5, ar: "ورقة إخراج", en: "Removal certificate", perAr: "لكل حمولة", perEn: "per load", whyAr: "تثبت إن المادة طلعت، ولمن، وكم. صاحب الموقع يحتاجها قدّام الجهات.", whyEn: "Proves the material left, to whom and how much. The site owner needs it for the authorities." },
    { k: "haul", omr: 5, ar: "تنسيق النقل", en: "Transport coordination", perAr: "لكل حمولة", perEn: "per load", whyAr: "نجيب شاحنة قريبة، ونستفيد من الشاحنات اللي ترجع فاضية.", whyEn: "We find a nearby truck, including trucks returning empty." },
    { k: "file", omr: 50, ar: "ملف المواد للمستثمر", en: "Materials file for an investor", perAr: "لكل ملف", perEn: "per file", whyAr: "الكميات الموجودة فعلاً، ومكانها، ومسافتها، وجودتها.", whyEn: "The quantities that really exist, where, how far, and their quality." }
  ];

  /* ---------- materials (simple names) ----------
     price: typical price at the seller's site, OMR per tonne — estimates, to be replaced by real quotes. */
  const MATS = [
    { k: "marble_chips", tex: "slab", start: 1, ar: "كِسَر وقصاصات الرخام", en: "Marble chips & offcuts", price: [1, 3],
      buyAr: "مصانع الطابوق والبلاط، وورش التيرازو والموزاييك في المضيبي وسناو.", buyEn: "Block and tile plants, terrazzo and mosaic workshops in Al Mudhaibi and Sinaw." },
    { k: "marble_white", tex: "powder", ar: "بودرة الرخام الأبيض النظيف (كالسيوم للعلف)", en: "Clean white marble powder (feed calcium)", price: [4, 8],
      buyAr: "مزارع الدجاج البيّاض ومصانع الأعلاف في المحافظة.", buyEn: "Layer-hen farms and feed mills in the governorate." },
    { k: "crusher_dust", tex: "dust", ar: "غبار الكسارات", en: "Crusher dust", price: [0.5, 1.5],
      buyAr: "مصانع البلوك والخرسانة الجاهزة، ومقاولو الطرق.", buyEn: "Block and ready-mix plants, road contractors." },
    { k: "palm_fronds", tex: "palm", start: 1, ar: "سعف النخيل", en: "Palm fronds", price: [0, 10],
      buyAr: "مصنع ألواح وأبواب من السعف في إبراء، ومربّو المواشي.", buyEn: "A frond board and door factory in Ibra, livestock owners." },
    { k: "date_pits", tex: "pits", ar: "نوى التمر", en: "Date pits", price: [15, 35],
      buyAr: "مصانع الأعلاف، ومحامص قهوة النوى.", buyEn: "Feed mills and date-pit coffee roasters." },
    { k: "steel_scrap", tex: "metal", start: 1, ar: "حديد وخردة", en: "Steel & scrap", price: [60, 110],
      buyAr: "ساحات الخردة في إبراء والمضيبي، ثم المصاهر داخل عُمان.", buyEn: "Scrap yards in Ibra and Al Mudhaibi, then smelters inside Oman." },
    { k: "nonferrous", tex: "copper", ar: "معادن غير حديدية (ألمنيوم ونحاس)", en: "Non-ferrous metals (aluminium & copper)", price: [350, 500],
      buyAr: "تجار الخردة المرخّصون ومصاهر الألمنيوم داخل عُمان.", buyEn: "Licensed scrap dealers and aluminium smelters inside Oman." },
    { k: "cd_waste", tex: "soil", ar: "مخلفات البناء والهدم", en: "Construction & demolition waste", price: [0, 1],
      buyAr: "كسارة متنقلة في إبراء (ركام للطرق)، والبلديات للردم.", buyEn: "A mobile crusher in Ibra (road aggregate), municipalities for fill." }
  ];
  const mat = (k) => MATS.find((m) => m.k === k) || MATS[0];
  const matName = (k) => L(mat(k).ar, mat(k).en);
  /* the three starting materials, as shown on the home page */
  const STARTERS = [
    { ar: "كِسَر الرخام", en: "Marble chips", tex: "slab", k: "marble_chips", whyAr: "هوية المضيبي، والمشتري قريب.", whyEn: "Al Mudhaibi's identity; buyers are close." },
    { ar: "سعف ونوى النخيل", en: "Palm fronds & date pits", tex: "palm", k: "palm_fronds", whyAr: "في إبراء مصنع يشتري السعف من الحين.", whyEn: "A factory in Ibra already buys fronds." },
    { ar: "الحديد والخردة", en: "Steel & scrap", tex: "metal", k: "steel_scrap", whyAr: "قيمتها عالية وتتحمّل تكلفة النقل.", whyEn: "High value, so it can carry the transport cost." }
  ];

  /* ---------- verification: two levels only ---------- */
  const LEVELS = {
    field: { ar: "موثّق ميدانياً", en: "Field-verified", dAr: "صور + موقع GPS + فحص بسيط", dEn: "Photos + GPS + simple tests" },
    lab: { ar: "مفحوص في مختبر", en: "Lab-tested", dAr: "عيّنة فُحصت في مختبر", dEn: "A sample tested in a lab" },
    none: { ar: "بانتظار الزيارة", en: "Awaiting visit", dAr: "لم نزره بعد", dEn: "Not visited yet" }
  };

  /* ---------- demo offers (all examples) ---------- */
  const DEMO_OFFERS = [
    { id: "o1", mat: "marble_chips", wil: "MUD", qty: 1200, level: "field", price: 1.5, sAr: "محجر رخام أبيض", sEn: "White marble quarry", dx: -18, dy: -14 },
    { id: "o2", mat: "marble_white", wil: "MUD", qty: 300, level: "lab", price: 6, sAr: "مصنع قص رخام", sEn: "Marble cutting plant", dx: 16, dy: -20 },
    { id: "o3", mat: "crusher_dust", wil: "MUD", place: "SINAW", qty: 2500, level: "field", price: 0.8, sAr: "كسارة", sEn: "Crusher" },
    { id: "o4", mat: "marble_chips", wil: "DIM", qty: 800, level: "field", price: 1, sAr: "محجر رخام داكن", sEn: "Dark marble quarry" },
    { id: "o5", mat: "palm_fronds", wil: "QAB", qty: 40, level: "field", price: 0, sAr: "مزارع نخيل (تجميع)", sEn: "Palm farms (pooled)" },
    { id: "o6", mat: "date_pits", wil: "BID", qty: 12, level: "field", price: 25, sAr: "مصنع تمور", sEn: "Date packing plant" },
    { id: "o7", mat: "steel_scrap", wil: "IBR", qty: 18, level: "field", price: 85, sAr: "ورش حدادة (تجميع)", sEn: "Metal workshops (pooled)", dx: -16, dy: -12 },
    { id: "o8", mat: "cd_waste", wil: "IBR", qty: 600, level: "field", price: 0, sAr: "مقاول هدم", sEn: "Demolition contractor", dx: 18, dy: 10 },
    { id: "o9", mat: "palm_fronds", wil: "WBK", qty: 25, level: "field", price: 0, sAr: "مزارع نخيل", sEn: "Palm farms" }
  ].map((o) => Object.assign({ demo: true }, o));

  const userOffers = () => store.get("td_offers", []);
  function addOffer(o) { const list = userOffers(); list.unshift(Object.assign({ id: "u" + Date.now().toString(36), level: "none", mine: true, ts: Date.now() }, o)); store.set("td_offers", list.slice(0, 30)); }
  const offers = () => userOffers().concat(DEMO_OFFERS);

  /* ---------- standing buyer requests (demo examples + the user's own) ---------- */
  const DEMO_REQ = [
    { id: "r1", mat: "crusher_dust", wil: "MUD", qty: 400, every: "m", max: 2, bAr: "مصنع طابوق", bEn: "Block plant" },
    { id: "r2", mat: "marble_white", wil: "QAB", qty: 10, every: "m", max: 20, bAr: "مزرعة دجاج بيّاض", bEn: "Layer-hen farm" },
    { id: "r3", mat: "palm_fronds", wil: "IBR", qty: 60, every: "m", max: null, bAr: "مصنع ألواح من السعف", bEn: "Frond board factory" },
    { id: "r4", mat: "steel_scrap", wil: "IBR", qty: 30, every: "m", max: 95, bAr: "ساحة خردة", bEn: "Scrap yard" },
    { id: "r5", mat: "cd_waste", wil: "IBR", qty: 500, every: "once", max: 0, bAr: "كسارة متنقلة (مشروع شباب)", bEn: "Mobile crusher (youth project)" },
    { id: "r6", mat: "marble_chips", wil: "MUD", qty: 50, every: "m", max: 3, bAr: "ورشة تيرازو وموزاييك", bEn: "Terrazzo & mosaic workshop" }
  ].map((r) => Object.assign({ demo: true }, r));
  const userRequests = () => store.get("td_requests", []);
  function addRequest(r) { const list = userRequests(); list.unshift(Object.assign({ id: "q" + Date.now().toString(36), mine: true, ts: Date.now() }, r)); store.set("td_requests", list.slice(0, 30)); }
  const requests = () => userRequests().concat(DEMO_REQ);
  /* offers that could serve a request: same material, close enough */
  const matchesFor = (r) => offers().filter((o) => o.mat === r.mat && km(o.wil, r.wil) <= 50);

  /* ---------- WhatsApp link (no request is made; it is only a link) ---------- */
  const wa = (text) => "https://wa.me/" + TD_WA_NUMBER + "?text=" + encodeURIComponent(text);

  /* ---------- auction: only when enough of one material is pooled ---------- */
  const AUCTION_MIN_T = 500;

  /* ---------- general references ---------- */
  const SOURCES = [
    { t: "مدائن — مدينة المضيبي الصناعية: 9 ملايين م²، 14 مشروعاً (يوليو 2026)، إيجار مجاني أول سنتين ثم خصم 50% لثلاث سنوات", url: "https://www.madayn.om/" },
    { t: "بيئة × مدائن — تسجيل المصانع وتصريح نقل المخلفات قبل النقل (فبراير 2026)", url: "https://www.beah.om/" },
    { t: "قانون البيئة (المرسوم السلطاني 114/2001) وقانون الثروة المعدنية (المرسوم السلطاني 19/2019)", url: "https://qanoon.om/" },
    { t: "المركز الوطني للإحصاء والمعلومات — سكان شمال الشرقية", url: "https://www.ncsi.gov.om/" }
  ];

  window.TDM = { TRUTH, WIL, SINAW, wil, wilName, ROADS, km, LOCAL_KM, TRUCK_T, BANDS, trip, FEES, MATS, mat, matName, STARTERS, LEVELS,
    DEMO_OFFERS, offers, userOffers, addOffer, DEMO_REQ, requests, userRequests, addRequest, matchesFor, wa, AUCTION_MIN_T, SOURCES };
})();
