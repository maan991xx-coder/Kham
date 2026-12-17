/* Tadweer — the whole site in four pages. Each page answers one question:
   1) من يأخذ المادة؟  2) كم يدفع ومن؟  3) كم يكلف النقل؟  4) من يستفيد؟
   The rule behind all four: the seller pays nothing. The buyer pays only the transport
   (it includes one small fixed fee per load for the removal paper and the coordination). */
(function () {
  "use strict";
  const { L, nf, esc, store, texture } = TDL;
  const { $, icon } = TDA;
  const M = TDM, U = TDU;
  const S = window.SCREENS;

  /* one fixed fee per load, paid with the transport (proposed) */
  const FEE = 5;
  /* what the buyer pays today for a new material, delivered (OMR/t, rough estimates) */
  const ALT = { marble_chips: 4, crusher_dust: 3, cd_waste: 3, marble_white: 30, palm_fronds: null, date_pits: 90, steel_scrap: null, nonferrous: null };
  const METALS = ["steel_scrap", "nonferrous"];

  const qhead = (n, q, a) => `<div class="qhead"><span class="qn">${U.num(n)}</span><div><h1>${q}</h1><p>${a}</p></div></div>`;
  const where = (k) => {
    const ws = Array.from(new Set(M.offers().filter((o) => o.mat === k).map((o) => o.wil)));
    return ws.length ? ws.map((w) => M.wilName(w)).join("، ") : "—";
  };
  const loadCost = (km) => M.trip(km).price + FEE;

  /* ================= 1) WHO TAKES IT? ================= */
  S[""] = {
    html() {
      const row = (m) => `<tr><td><span class="mt">${texture(m.tex, m.k, 44, 44)}</span><b>${esc(L(m.ar, m.en))}</b></td><td>${esc(L(m.buyAr, m.buyEn))}</td><td class="xs">${esc(where(m.k))}</td></tr>`;
      return `<div class="page four"><div class="wrap">
        ${qhead(1, L("من يأخذ المادة؟", "Who takes the material?"), L("مصانع ومزارع وورش داخل شمال الشرقية. هم ياخذونها بشاحنتهم أو نرتب لهم شاحنة، وصاحب المحجر أو المصنع ما يدفع شي.", "Plants, farms and workshops inside North Al Sharqiyah. They haul it with their own truck or we arrange one, and the quarry or factory pays nothing."))}
        <div class="tbl-wrap"><table class="tbl wrapcells four-t"><thead><tr><th>${L("المادة", "Material")}</th><th>${L("من يأخذها", "Who takes it")}</th><th>${L("وين موجودة (أمثلة)", "Where it is (examples)")}</th></tr></thead>
          <tbody>${M.MATS.map(row).join("")}</tbody></table></div>
        <div class="cta2">
          <a class="bigbtn b-sell" href="${M.wa(L("السلام عليكم، عندي مادة متبقية وأبغى أحد ياخذها", "Hello, I have leftover material and want someone to take it"))}" target="_blank" rel="noopener noreferrer">${icon("quarry")}<span><b>${L("عندي مادة", "I have material")}</b><small>${L("أرسل صورة الكومة ومكانها على واتساب", "Send a photo of the pile and its place on WhatsApp")}</small></span></a>
          <a class="bigbtn b-wa" href="${M.wa(L("السلام عليكم، أحتاج مادة لمصنعي أو مزرعتي", "Hello, I need a material for my plant or farm"))}" target="_blank" rel="noopener noreferrer">${U.waIcon}<span><b>${L("أحتاج مادة", "I need material")}</b><small>${L("قل لنا وش تحتاج ووين أنت", "Tell us what you need and where you are")}</small></span></a>
        </div>
        <p class="xs muted mt1 mb0">${U.demoTag()} ${L("أماكن المواد أمثلة للعرض. الفريق يحصرها ميدانياً.", "Locations are examples; the team surveys them in the field.")}</p>
      </div></div>`;
    }
  };

  /* ================= 2) WHO PAYS WHAT? ================= */
  S.pay = {
    html() {
      const party = (cls, ic, who, amt, what) => `<div class="party ${cls}">${icon(ic)}<div><small>${who}</small><b>${amt}</b><p>${what}</p></div></div>`;
      return `<div class="page four"><div class="wrap">
        ${qhead(2, L("كم يدفع ومن؟", "Who pays what?"), L("البائع ما يدفع شي. المشتري يدفع النقل فقط. يعني شراء المادة = نقلها.", "The seller pays nothing. The buyer pays only the transport. Buying the material means hauling it away."))}
        <div class="parties">
          ${party("p-sell", "quarry", L("صاحب المحجر أو المصنع", "Quarry or factory owner"), "0 " + L("ر.ع", "OMR"), L("يعطي المادة مجاناً، وتطلع من أرضه بدون ما يخسر شي.", "Gives the material for free; it leaves his land at no cost."))}
          ${party("p-buy", "truck", L("المشتري", "The buyer"), L("النقل فقط", "Transport only"), L("أجرة الشاحنة، ومعها " + FEE + " ر.ع لكل حمولة (ورقة الإخراج والتنسيق).", "The truck fare, plus " + FEE + " OMR per load (removal paper and coordination)."))}
          ${party("p-us", "coin", L("المشروع", "The project"), FEE + " " + L("ر.ع لكل حمولة", "OMR per load"), L("مبلغ ثابت صغير. ما فيه اشتراك ولا نسبة. التصفح مجاني للكل.", "A small fixed amount. No subscription, no percentage. Browsing is free."))}
        </div>
        <section class="card pad-s mt1" aria-labelledby="exH">
          <div class="row between"><h2 class="h3" id="exH">${L("احسبها: كم يدفع المشتري؟", "Work it out: what does the buyer pay?")}</h2>${U.estTag(L("تقدير", "Estimate"))}</div>
          <div class="frow4">
            <div class="field"><label for="pMat">${L("المادة", "Material")}</label><select class="inp" id="pMat">${U.matOptions(store.get("td_pmat", "marble_chips"))}</select></div>
            <div class="field"><label for="pFrom">${L("من", "From")}</label><select class="inp" id="pFrom">${U.wilOptions(store.get("td_from", "MUD"))}</select></div>
            <div class="field"><label for="pTo">${L("إلى", "To")}</label><select class="inp" id="pTo">${U.wilOptions(store.get("td_buyer_wil", "MUD"))}</select></div>
            <div class="field"><label for="pLoads">${L("عدد الحمولات", "Loads")}</label><input class="inp" id="pLoads" type="number" min="1" max="50" step="1" value="${+store.get("td_loads", 1) || 1}" inputmode="numeric"></div>
          </div>
          <div id="pOut" aria-live="polite"></div>
        </section>
      </div></div>`;
    },
    mount(root) {
      const draw = () => {
        const mk = $("#pMat", root).value, a = $("#pFrom", root).value, b = $("#pTo", root).value;
        const n = Math.max(1, Math.min(50, Math.round(+$("#pLoads", root).value || 1)));
        store.set("td_pmat", mk); store.set("td_from", a); store.set("td_buyer_wil", b); store.set("td_loads", n);
        const km = M.km(a, b), per = loadCost(km), tot = per * n, t = M.TRUCK_T * n, perT = tot / t, alt = ALT[mk];
        const cell = (lab, v, sub) => `<div><small>${lab}</small><b>${v}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;
        const cmp = alt ? `<p class="small mb0 mt1">${icon("check")} ${L(`المادة الجديدة تكلّف المشتري حوالي ${nf(alt)} ر.ع للطن. هنا يدفع حوالي ${U.pf(perT)} ر.ع للطن نقل فقط.`, `New material costs the buyer about ${nf(alt)} OMR/t. Here he pays about ${U.pf(perT)} OMR/t, transport only.`)}</p>` : "";
        const metal = METALS.includes(mk) ? `<p class="small mb0 mt1 warnline">${L("الحديد والنحاس والألمنيوم لها سعر في السوق، فالبائع يتفق مع المشتري على السعر، والنقل على المشتري.", "Steel, copper and aluminium have a market price: the seller agrees it with the buyer, and the transport is on the buyer.")}</p>` : "";
        $("#pOut", root).innerHTML = `<div class="tres t4">${cell(L("البائع يدفع", "Seller pays"), "0 " + L("ر.ع", "OMR"))}${cell(L("المشتري يدفع", "Buyer pays"), U.num(nf(tot)) + " " + L("ر.ع", "OMR"), L(`${n} × (${nf(per - FEE)} نقل + ${FEE} رسم)`, `${n} × (${nf(per - FEE)} truck + ${FEE} fee)`))}${cell(L("للطن", "Per tonne"), U.num(U.pf(perT)) + " " + L("ر.ع", "OMR"), L(`${nf(t)} طن تقريباً`, `about ${nf(t)} t`))}${cell(L("المسافة", "Distance"), U.num(km) + " " + L("كم", "km"), U.verdict(M.trip(km).verdict))}</div>${cmp}${metal}`;
      };
      root.addEventListener("change", draw); root.addEventListener("input", draw); draw();
      return () => { root.removeEventListener("change", draw); root.removeEventListener("input", draw); };
    }
  };

  /* ================= 3) WHAT DOES TRANSPORT COST? ================= */
  S.transport = {
    html() {
      return `<div class="page four"><div class="wrap">
        ${qhead(3, L("كم يكلف النقل؟", "What does transport cost?"), L("النقل على المشتري: يرسل شاحنته، أو نرتب له شاحنة قريبة. شاحنة القلاب تحمل حوالي 20 طن، والسعر بالنقلة.", "Transport is on the buyer: he sends his truck, or we arrange a nearby one. A tipper carries about 20 t, priced per trip."))}
        <div class="split2">
          <section class="card pad-s">
            <div class="row between"><h2 class="h3">${L("سعر النقلة حسب المسافة", "Trip price by distance")}</h2>${U.estTag(L("تقدير — نحدّثه بعد سؤال الناقلين", "Estimate — updated after asking truckers"))}</div>
            <div class="tbl-wrap"><table class="tbl"><thead><tr><th>${L("المسافة", "Distance")}</th><th class="n">${L("النقلة", "Per trip")}</th><th class="n">${L("مع الرسم", "With fee")}</th><th class="n">${L("للطن", "Per tonne")}</th></tr></thead>
              <tbody>${M.BANDS.map((b) => `<tr><td>${L(b.ar, b.en)}</td><td class="n">${b.plus ? L("من ", "from ") : ""}${U.num(nf(b.trip))}</td><td class="n">${b.plus ? L("من ", "from ") : ""}${U.num(nf(b.trip + FEE))}</td><td class="n">${U.num(U.pf((b.trip + FEE) / M.TRUCK_T))}</td></tr>`).join("")}</tbody></table></div>
            <p class="xs muted mt1 mb0">${L("بالريال العُماني. الرسم = " + FEE + " ر.ع لكل حمولة (ورقة الإخراج والتنسيق، مقترح).", "In OMR. Fee = " + FEE + " OMR per load (removal paper and coordination, proposed).")}</p>
            <div class="rulebox mt1">${icon("pin")}<div><b>${L("القريب أولاً: 50 كم كحد أقصى", "Nearby first: 50 km at most")}</b><p class="small mb0">${L("بعدها النقل يصير أغلى من المادة الجديدة. الحديد والخردة تتحمّل مسافة أبعد.", "Beyond that, transport costs more than new material. Steel and scrap can go further.")}</p></div></div>
            <div class="rulebox mt1">${icon("truck")}<div><b>${L("شاحنة راجعة فاضية = أرخص", "A truck returning empty = cheaper")}</b><p class="small mb0">${L("نربط الحمولة مع شاحنة راجعة نفس الطريق.", "We pair the load with a truck returning the same way.")}</p></div></div>
          </section>
          <section class="card pad-s" aria-labelledby="tkH">
            <h2 class="h3" id="tkH">${L("احسب نقلتك", "Price your trip")}</h2>
            <div class="frow"><div class="field"><label for="tFrom">${L("المادة في", "Material is in")}</label><select class="inp" id="tFrom">${U.wilOptions(store.get("td_from", "MUD"))}</select></div>
              <div class="field"><label for="tTo">${L("المشتري في", "Buyer is in")}</label><select class="inp" id="tTo">${U.wilOptions(store.get("td_buyer_wil", "IBR"))}</select></div></div>
            <div id="tOut" aria-live="polite"></div>
            <p class="xs muted mb0 mt1">${L("المسافات تقريبية بين مراكز الولايات، وداخل نفس الولاية نحسبها 15 كم.", "Distances are approximate between wilayat centres; inside the same wilayat we count 15 km.")}</p>
          </section>
        </div>
      </div></div>`;
    },
    mount(root) {
      const draw = () => {
        const a = $("#tFrom", root).value, b = $("#tTo", root).value, t = M.trip(M.km(a, b));
        store.set("td_from", a); store.set("td_buyer_wil", b);
        const say = { ok: L("قريبة، تستاهل.", "Close; worth it."), edge: L("على الحد: تمشي مع شاحنة راجعة فاضية.", "Borderline: works with a truck returning empty."), far: L("بعيدة: تستاهل للحديد والخردة فقط.", "Far: worth it only for steel and scrap.") }[t.verdict];
        $("#tOut", root).innerHTML = `<div class="tres"><div><small>${L("المسافة", "Distance")}</small><b>${U.num(t.km)} <small>${L("كم", "km")}</small></b></div><div><small>${L("النقلة مع الرسم", "Trip with fee")}</small><b>${U.num("~" + nf(t.price + FEE))} <small>${L("ر.ع", "OMR")}</small></b></div><div><small>${L("للطن", "Per tonne")}</small><b>${U.num(U.pf((t.price + FEE) / M.TRUCK_T))} <small>${L("ر.ع", "OMR")}</small></b></div></div>
          <div class="tverd">${U.verdict(t.verdict)}<span class="small">${say}</span></div>`;
      };
      root.addEventListener("change", draw); draw();
      return () => root.removeEventListener("change", draw);
    }
  };

  /* ================= 4) WHO BENEFITS? ================= */
  S.benefit = {
    html() {
      const B = [
        ["quarry", L("صاحب المحجر أو المصنع", "Quarry or factory owner"), L("أرضه تفضى بدون ما يدفع، ويأخذ ورقة إخراج تثبت إن المخلفات طلعت. تفيده قدّام البيئة ويوم يقفل المحجر وينظّف الموقع.", "His land is cleared at no cost, and he gets a removal paper proving the waste left. It helps with the Environment Authority and when he closes and cleans up the quarry.")],
        ["factory", L("المشتري", "The buyer"), L("مادة قريبة بسعر النقل فقط، أرخص من المادة الجديدة.", "Nearby material for the price of transport only, cheaper than new material.")],
        ["truck", L("أصحاب الشاحنات في الولايات", "Truck owners in the wilayat"), L("نقلات أكثر، وشاحنات ما ترجع فاضية.", "More trips, and trucks that don't come back empty.")],
        ["leaf", L("المحافظة والناس", "The governorate and its people"), L("أقل رمي في الأودية، وشغل لشباب المنطقة، وبيانات تجذب مستثمراً يبني مصنعاً في مدينة المضيبي الصناعية.", "Less dumping in wadis, jobs for local youth, and data that attracts an investor to build a plant in Al Mudhaibi Industrial City.")],
        ["coin", L("المشروع نفسه", "The project itself"), L(FEE + " ر.ع ثابتة لكل حمولة تغطي التشغيل. ما فيه اشتراك ولا نسبة.", FEE + " OMR fixed per load covers running costs. No subscription, no percentage.")]
      ];
      const t = M.TRUTH;
      const stat = (v, ar, en) => `<div class="tstat"><b>${U.num(nf(v))}</b><span>${L(ar, en)}</span></div>`;
      return `<div class="page four"><div class="wrap">
        ${qhead(4, L("من يستفيد؟", "Who benefits?"), L("الكل يربح، والفلوس تبقى داخل شمال الشرقية.", "Everyone gains, and the money stays inside North Al Sharqiyah."))}
        <div class="bgrid">${B.map(([ic, who, what]) => `<div class="bcard">${icon(ic)}<b>${who}</b><p>${what}</p></div>`).join("")}</div>
        <section class="truth mt1" aria-labelledby="truthH">
          <div class="truth-h"><h2 id="truthH">${L("عداد الحقيقة", "Reality counter")}</h2><p>${L("نبدأ من الصفر، والفريق يعبّيه أثناء تجربة 8 أسابيع: نزور 10 مواقع، ونقابل 10 مشترين، ونوصّل حمولة حقيقية.", "We start from zero; the team fills it during an 8-week pilot: visit 10 sites, meet 10 buyers, move one real load.")}</p></div>
          <div class="tstats">${stat(t.sites, "مواقع زرناها", "Sites visited")}${stat(t.tonnes, "أطنان مسجّلة", "Tonnes recorded")}${stat(t.requests, "مشترين", "Buyers")}${stat(t.loads, "حمولات خرجت", "Loads moved")}</div>
        </section>
        <p class="xs muted mt1 mb0">${L("مصادر:", "Sources:")} ${M.SOURCES.map((s) => U.srcLink(s.url)).join(" · ")}</p>
      </div></div>`;
    }
  };
})();
