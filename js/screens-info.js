/* Tadweer — data & sources (real vs estimate vs simulated) and the short market rules */
(function () {
  "use strict";
  const T = TDL, { L, nf, esc } = TDL;
  const { $, icon } = TDA;
  const M = TDM, U = TDU;
  const S = window.SCREENS;

  /* ================= DATA & SOURCES ================= */
  const CATS = { mudhaibi_ic: ["مدينة المضيبي الصناعية", "Al Mudhaibi Industrial City"], north_sharqiyah: ["شمال الشرقية والمضيبي", "North Al Sharqiyah & Al Mudhaibi"], marble: ["الرخام", "Marble"], beah: ["بيئة والمخلّفات", "be'ah & waste"], policy: ["السياسات والتنظيم", "Policy & regulation"], madayn: ["مدائن", "Madayn"], mining_national: ["التعدين — وطنياً", "Mining — national"], mining_regional: ["التعدين — مقارنة إقليمية", "Mining — regional comparison"], gypsum: ["الجبس", "Gypsum"], limestone: ["الحجر الجيري", "Limestone"], cement: ["الأسمنت", "Cement"], construction_prices: ["أسعار مواد البناء", "Construction prices"], transport: ["النقل", "Transport"] };
  const catLabel = (c) => (CATS[c] ? L(CATS[c][0], CATS[c][1]) : esc(c || L("أخرى", "Other")));
  function groups(items) { const order = Object.keys(CATS); const m = {}; items.forEach((it) => (m[it.category || "other"] = m[it.category || "other"] || []).push(it)); return Object.entries(m).sort((a, b) => ((order.indexOf(a[0]) + 99) % 99) - ((order.indexOf(b[0]) + 99) % 99)); }

  S.refs = {
    html() {
      const R = M.REAL;
      const items = R && Array.isArray(R.items) ? R.items : [];
      const pi = R && Array.isArray(R.price_index) ? R.price_index : [];
      const feat = R && R.featured ? R.featured.map((id) => items.find((x) => x.id === id)).filter(Boolean) : [];
      return `<div class="page"><div class="wrap">
        ${U.head(L("البيانات والمراجع", "Data & sources"), L("ما هو حقيقي، ومن أين جاء", "What is real, and where it came from"), L("كل رقم حقيقي يُعرض مع مصدره وتاريخه ومدى الثقة فيه؛ وكل تقدير موسوم «تقدير»؛ وكل ما هو تجريبي مكتوب عليه «تجريبي».", "Every real figure is shown with its source, date and confidence; every estimate is tagged “estimate”; everything simulated is tagged “simulation”."), (R ? U.realTag() + " " : "") + U.estTag() + " " + U.sim())}
        ${feat.length ? `<h3>${L("أهم الأرقام", "Key figures")}</h3><div class="real-grid">${feat.map(U.realItem).join("")}</div>` : ""}
        <div class="card mt2"><div class="card-head"><div><h3>${L("دليل الأسعار لكل مادة", "Price reference per material")}</h3><p class="sub">${L("السعر المعتاد ← سعر المزاد ومتوسط الأسعار الشهري", "Reference band → auction reference price and monthly index")}</p></div></div>
          <div class="tbl-wrap"><table class="tbl wrapcells"><thead><tr><th>${L("المادة", "Material")}</th><th class="n">${L("السعر المعتاد ر.ع/طن", "Band OMR/t")}</th><th>${L("الأساس", "Basis")}</th><th>${L("المنهجية والمراجع", "Method & references")}</th></tr></thead><tbody>${M.MATS.map((m) => { const b = M.band(m.id); return `<tr><td><b>${esc(U.matShort(m.id))}</b></td><td class="n">${U.num(U.pf(b.lo) + " – " + U.pf(b.hi))}</td><td>${U.kindTag(b.kind)}</td><td class="xs">${b.note ? `<div>${esc(b.note)}</div>` : ""}${U.refList(b.refs) || (b.real ? U.srcLink(b.src) : L("نموذج العرض", "Demo model"))}</td></tr>`; }).join("")}</tbody></table></div>
          ${pi.length ? `<details class="mt1"><summary class="small">${L("الأسعار الخام كما جُمعت", "Raw prices as collected")} (${pi.length})</summary><div class="tbl-wrap mt1"><table class="tbl wrapcells"><thead><tr><th>${L("المادة", "Material")}</th><th class="n">${L("أدنى", "Low")}</th><th class="n">${L("أعلى", "High")}</th><th>${L("الوحدة", "Unit")}</th><th>${L("ملاحظات", "Notes")}</th><th>${L("المصدر", "Source")}</th></tr></thead><tbody>${pi.map((p) => `<tr><td>${esc(p.material || p.material_ar || "")}</td><td class="n">${p.price_low == null ? "—" : U.num(U.pf(+p.price_low, 3))}</td><td class="n">${p.price_high == null ? "—" : U.num(U.pf(+p.price_high, 3))}</td><td class="xs">${esc(p.unit || "")}</td><td class="xs">${esc(p.note || p.notes || p.basis || "")}</td><td class="xs">${U.srcLink(p.source_url)}</td></tr>`).join("")}</tbody></table></div></details>` : ""}
        </div>
        ${items.length ? `<p class="small muted mt2">${L("جُمعت بتاريخ", "Collected on")} ${U.num(esc(R.generated || ""))} · ${items.length} ${L("رقماً", "indicators")} · ${pi.length} ${L("سعراً معتاداً", "reference prices")}${R.fx_note ? " · " + esc(R.fx_note) : ""}</p>` + groups(items).map(([c, arr]) => `<h3 class="mt2">${catLabel(c)} <span class="xs muted">(${arr.length})</span></h3><div class="real-grid">${arr.map(U.realItem).join("")}</div>`).join("") : `<div class="empty">${L("لم تُضف بيانات القطاع الموثّقة بعد.", "Sourced sector data has not been added yet.")}</div>`}
        <div class="grid g2 mt2">
          <div class="card"><h3>${L("ما هو التجريبي؟", "What is simulated?")}</h3><ul class="small mb0"><li>${L("الكميات المعروضة والأسعار المقدّمة ونتائج المزاد الأسبوعي.", "Weekly auction lots, bids and results.")}</li><li>${L("أسعار الشهر وحركة متوسط الأسعار.", "Monthly prices and composite index moves.")}</li><li>${L("رموز المشاركين (S-011، B-022…) وعروض العقود.", "Participant codes (S-011, B-022…) and contract offers.")}</li><li>${L("المنشآت في دليل الأعضاء وكمياتها — أسماء افتراضية.", "Companies in the directory and their volumes — fictional names.")}</li></ul></div>
          <div class="card"><h3>${L("ما هو تقدير؟", "What is an estimate?")}</h3><ul class="small mb0"><li>${L("المسافات بالطرق بين مراكز الولايات (تقريبية).", "Road distances between wilayat centres (approximate).")}</li><li>${L("سعر البديل عند المشتري، وكلفة المكب، وأجرة النقل.", "Buyer's alternative price, dump fee and freight rate.")}</li><li>${L("أسعار المواد التي لا يوجد لها سعر منشور موثّق.", "Bands for materials with no verified published price.")}</li></ul></div>
        </div>
        <div class="card mt2"><h3>${L("مراجع عامة", "General references")}</h3><ol class="srcs small mb0">${TD.sources.map((s) => `<li>${esc(s.t)} — ${U.srcLink(s.url)}</li>`).join("")}</ol></div>
      </div></div>`;
    }
  };

  /* ================= RULES (short) ================= */
  S.rules = {
    html() {
      const rules = [
        ["clock", L("مزاد واحد كل أسبوع", "One session a week"), L("تُعرض المواد من الأحد إلى الأربعاء، ويُقبل تقديم الأسعار من الخميس 08:00 حتى الأحد 12:00 بتوقيت مسقط، وتُعلن النتائج فور الإغلاق.", "Lots are listed Sunday–Wednesday; bids are accepted Thursday 08:00 to Sunday 12:00 Muscat time; results are published at the close.")],
        ["data", L("أقل كمية 25 طناً", "Minimum lot 25 t"), L("كل عرض = مادة واحدة بمستوى جودة واحد في موقع استلام واحد. المعادن والبلاستيك والخشب: 5 أطنان.", "One lot = one material, one grade, one pickup point. Metals, plastics and wood: 5 t.")],
        ["passport", L("مستويات الجودة A/B/C", "Quality grades A/B/C"), L("كل كمية تحمل شهادة جودة من مختبر؛ المستوى B عادي، وA سعره أعلى، وC سعره أقل.", "Every lot carries a lab quality passport; grade B is standard, A at a premium, C at a discount.")],
        ["pin", L("السعر في موقع البائع", "Prices are ex-site"), L("كل الأسعار بالريال العُماني للطن في موقع البائع، دون التحميل والنقل؛ المشتري يرى التكلفة مع التوصيل قبل أن يقدّم سعره.", "All prices are OMR per tonne at the seller's site, excluding loading and freight; buyers see the delivered cost before bidding.")],
        ["lock", L("أسعار سرية", "Sealed bids"), L("لا يرى أحد سعر غيره قبل الإغلاق، ويمكن تعديل السعر أو سحبه حتى الإغلاق.", "Nobody sees another bid before the close; bids can be changed or withdrawn until then.")],
        ["gavel", L("الفائز: الأعلى الذي يغطي الحد الأدنى", "Award: highest bid covering the reserve"), L("يفوز أعلى سعر إذا غطّى الحد الأدنى للبائع، ويدفع سعره هو. عند التساوي يفوز الأسبق. وإلا تُعرض الكمية مرة ثانية.", "The highest bid wins if it covers the seller's reserve, and pays its own price. Ties go to the earlier bid; otherwise the lot is relisted.")],
        ["truck", L("لا شحنة بدون تصريح نقل", "No load without a manifest"), L("يصدر تصريح نقل المخلفات من منظومة بيئة قبل خروج أي شاحنة، وبناقل مرخّص فقط.", "A be'ah waste-transport manifest is issued before any truck leaves, with licensed hauliers only.")],
        ["check", L("الوزن والجودة عند الاستلام", "Weight and quality at receipt"), L("ورقة وزن من ميزان معتمد (فرق مسموح ±2%)، وللمشتري 48 ساعة لتقديم شكوى على الجودة تُحسم بعيّنة ثانية في مختبر مستقل.", "A certified weighbridge ticket (±2% tolerance); the buyer has 48 h to raise a quality claim, settled by a second sample at an independent lab.")],
        ["bank", L("الدفع عبر البنك", "Payment through the bank"), L("يدفع المشتري عبر بنك أو مزوّد دفع مرخّص، ولا يحتفظ السوق بأموال الأعضاء. رسم السوق 0.20 ر.ع/طن من كل طرف على الكميات المبيعة فقط (المعادن والبلاستيك 1 ر.ع/طن).", "The buyer pays through a licensed bank or payment provider; the market never holds members' money. Market fee 0.20 OMR/t per side on cleared lots only (metals & plastics 1 OMR/t).")],
        ["book", L("النزاعات", "Disputes"), L("شكوى ← وساطة خلال 5 أيام عمل ← لجنة فنية ← تحكيم وفق القانون العُماني.", "Claim → mediation within 5 business days → technical committee → arbitration under Omani law.")]
      ];
      return `<div class="page"><div class="wrap narrow">
        ${U.head(L("القواعد", "Rules"), L("عشر قواعد قصيرة لكل من يبيع أو يشتري", "Ten short rules for everyone who buys or sells"), L("القواعد مكتوبة سلفاً حتى لا يتفاوض أحد على كل صفقة من الصفر.", "The rules are written in advance so nobody negotiates every deal from scratch."), `<button class="btn btn-ghost btn-sm" onclick="window.print()">${icon("print")} ${L("طباعة", "Print")}</button>`)}
        <ol class="rules-short">${rules.map((r, i) => `<li><span class="rs-n">${i + 1}</span><span class="rs-ic">${icon(r[0])}</span><div><b>${r[1]}</b><p>${r[2]}</p></div></li>`).join("")}</ol>
        <p class="legal">${icon("shield")}<span>${L("تدوير صناعي سوق لبيع وشراء مواد حقيقية، وليس سوق أسهم. والدفع يتم عن طريق بنك مرخّص. هذه قواعد مقترحة لنموذج أولي، ويتطلب الإطلاق الفعلي تأكيد الإطار التنظيمي مع الجهات المختصة.", "Tadweer is a commodities marketplace for buying and selling physical materials (by-products); it is not a securities exchange and trades no financial instruments. Any financial clearing or settlement goes through a licensed bank or payment provider. These are proposed rules for a prototype; a real launch requires confirming the regulatory framework with the competent authorities.")}</span></p>
      </div></div>`;
    }
  };
})();
