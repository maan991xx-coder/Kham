/* Tadweer — shared UI helpers: numbers, tags (مثال / مقترح / تقدير / حقيقي), page heads, selects, source links */
(function () {
  "use strict";
  const { L, nf, esc } = TDL;
  const M = TDM;

  const pf = (p, d) => (p == null || isNaN(p) ? "—" : nf(p, d == null ? (p % 1 ? 2 : 0) : d));
  const num = (s) => `<span class="num" dir="ltr">${s}</span>`;
  const rial = (x, d) => num(pf(x, d)) + " " + L("ر.ع", "OMR");
  const perT = () => L("ر.ع/طن", "OMR/t");
  const tonnes = (x) => num(nf(x)) + " " + L("طن", "t");

  /* tags */
  const demoTag = () => `<span class="sim-tag" title="${L("بيانات مثال للعرض، وليست حقيقية", "Example data for the demo, not real")}">${L("مثال", "Example")}</span>`;
  const propTag = () => `<span class="badge cu">${L("مقترح", "Proposed")}</span>`;
  const estTag = (t) => `<span class="badge cu">${t || L("تقدير", "Estimate")}</span>`;
  const realTag = () => `<span class="real-tag">${L("حقيقي بمصدره", "Real, sourced")}</span>`;
  const confTag = (c) => { const k = String(c || "").toLowerCase(); const map = { high: ["ثقة عالية", "High confidence", "gr"], medium: ["ثقة متوسطة", "Medium confidence", "cu"], low: ["ثقة منخفضة", "Low confidence", "rd"], published: ["منشور", "Published", "gr"], estimate: ["تقدير في المصدر", "Source estimate", "cu"], derived: ["محسوب", "Derived", "cu"] }; const m = map[k] || [c || "—", c || "—", ""]; return `<span class="badge conf ${m[2]}">${L(m[0], m[1])}</span>`; };

  const VERD = { ok: ["تستاهل", "Worth it"], edge: ["على الحد", "Borderline"], far: ["بعيدة", "Too far"] };
  const verdict = (v) => `<span class="verdict ${v === "edge" ? "marginal" : v}">${L(VERD[v][0], VERD[v][1])}</span>`;
  const level = (k) => { const l = M.LEVELS[k] || M.LEVELS.none; return `<span class="lvl lvl-${k}" title="${esc(L(l.dAr, l.dEn))}">${L(l.ar, l.en)}</span>`; };

  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return u || ""; } };
  const srcLink = (u, label) => (u ? `<a class="src-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(label || host(u))}</a>` : "");

  /* compact page head: title + one line + optional actions */
  const head = (h1, p, extra) => `<div class="phead"><div><h1>${h1}</h1>${p ? `<p>${p}</p>` : ""}</div>${extra ? `<div class="row phead-x">${extra}</div>` : ""}</div>`;

  /* selects */
  const matOptions = (sel, any) => (any ? `<option value="">${L("كل المواد", "All materials")}</option>` : "") + M.MATS.map((m) => `<option value="${m.k}"${m.k === sel ? " selected" : ""}>${esc(L(m.ar, m.en))}</option>`).join("");
  const wilOptions = (sel, any) => (any ? `<option value="">${L("كل الولايات", "All wilayat")}</option>` : "") + M.WIL.map((w) => `<option value="${w.k}"${w.k === sel ? " selected" : ""}>${esc(L(w.ar, w.en))}${w.noteAr ? " (" + esc(L(w.noteAr, w.noteEn)) + ")" : ""}</option>`).join("");


  function realItem(it) {
    const raw = it.value == null ? "—" : String(it.value).replace(/Manifest/g, "transport permit");
    const v = typeof it.value === "number" ? nf(it.value) : esc(raw);
    return `<div class="real-item"><div class="row between">${confTag(it.confidence)}<span class="xs muted">${it.as_of ? esc(it.as_of) : ""}</span></div><div class="rv${raw.length > 16 ? " long" : ""}" dir="auto">${v} <small>${esc(it.unit && it.unit !== "-" ? it.unit : "")}</small></div><p class="small mb0">${esc(L(it.label_ar || it.label_en || "", it.label_en || it.label_ar || ""))}</p><div class="xs muted">${srcLink(it.source_url, it.source_title || null)}</div></div>`;
  }

  function printPage() { try { window.print(); } catch (e) { TDA.toast(L("الطباعة غير متاحة هنا — افتح الصفحة في نافذة مستقلة", "Printing is not available here — open the page in its own window")); } }

  window.TDU = { pf, num, rial, perT, tonnes, demoTag, propTag, estTag, realTag, confTag, verdict, level, host, srcLink, head, matOptions, wilOptions, realItem, printPage };
})();
