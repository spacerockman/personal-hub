/* ============================================================
   Qimen Dunjia Subpage UI — runs 100% locally in browser
   Uses bundled QimenEngine (adapted from qfdk/qimen, ISC)
   ============================================================ */

(function () {
  // Traditional Lo Shu visual display order (top-left -> bottom-right)
  const PALACE_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6];

  const $ = (id) => document.getElementById(id);
  const el = {
    dateInput: $("qm-date"),
    timeInput: $("qm-time"),
    purposeSelect: $("qm-purpose"),
    btnCalc: $("qm-btn-calc"),
    btnNow: $("qm-btn-now"),
    summary: $("qm-summary"),
    board: $("qm-board"),
    detail: $("qm-detail"),
    patterns: $("qm-patterns"),
    suggestions: $("qm-suggestions")
  };

  let lastChart = null;
  let selectedGong = 1;

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function jxClass(jx) {
    if (!jx) return "ping";
    if (jx.includes("ji")) return "ji";
    if (jx.includes("xiong")) return "xiong";
    return "ping";
  }

  function setInputsToNow() {
    const now = new Date();
    el.dateInput.value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    el.timeInput.value = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    return now;
  }

  function getSelectedDate() {
    if (el.dateInput.value && el.timeInput.value) {
      const parsed = new Date(`${el.dateInput.value}T${el.timeInput.value}:00`);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }

  function renderSummary(chart) {
    const sz = chart.siZhu || {};
    const js = chart.juShu || {};
    const ov = chart.analysis || {};
    const kwZhi = Array.isArray(chart.kongWangZhi) ? chart.kongWangZhi.join("、") : "无";
    const ma = chart.maStar && chart.maStar.zhi ? `${chart.maStar.zhi} (${chart.maStar.gong}宫)` : "无";

    el.summary.innerHTML = `
      <div class="qm-stat-card">
        <div class="qm-stat-label">公历 / 农历</div>
        <div class="qm-stat-value">${escapeHtml((chart.basicInfo?.date || "").slice(0, 16))}</div>
        <div style="font-size:12px;color:var(--ink-muted);margin-top:3px;">${escapeHtml(chart.basicInfo?.lunarDate || "")}</div>
      </div>
      <div class="qm-stat-card">
        <div class="qm-stat-label">四柱干支</div>
        <div class="qm-pillars">
          <span class="qm-pillar">${escapeHtml(sz.year || "")}</span>
          <span class="qm-pillar">${escapeHtml(sz.month || "")}</span>
          <span class="qm-pillar">${escapeHtml(sz.day || "")}</span>
          <span class="qm-pillar">${escapeHtml(sz.time || "")}</span>
        </div>
      </div>
      <div class="qm-stat-card">
        <div class="qm-stat-label">节气与局数</div>
        <div class="qm-stat-value">${escapeHtml(js.fullName || "")}</div>
        <div style="font-size:12px;color:var(--ink-muted);margin-top:3px;">节气：${escapeHtml(js.jieQiName || "")} · 旬首：${escapeHtml(chart.xunShou || "")}</div>
      </div>
      <div class="qm-stat-card">
        <div class="qm-stat-label">值符 / 值使 · 整体</div>
        <div class="qm-stat-value">
          ${escapeHtml(chart.zhiFuXing || "")} / ${escapeHtml(chart.zhiShiMen || "")}
          <span class="qm-jx ${jxClass(ov.overallJiXiong)}" style="margin-left:6px;">${escapeHtml(ov.overallJiXiongText || "平")}</span>
        </div>
        <div style="font-size:12px;color:var(--ink-muted);margin-top:3px;">空亡：${escapeHtml(kwZhi)} · 驿马：${escapeHtml(ma)}</div>
      </div>
    `;
  }

  function renderBoard(chart) {
    el.board.innerHTML = "";
    const analysis = chart.jiuGongAnalysis || {};
    const zfGong = Number(chart.zhiFuGong);
    const zsGong = Number(chart.zhiShiGong);

    for (const num of PALACE_ORDER) {
      const p = analysis[num] || { gongName: `${num}宫`, direction: "", jiXiong: "ping", jiXiongText: "平" };
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "qm-cell" + (num === 5 ? " center" : "") + (num === selectedGong ? " active" : "");
      btn.dataset.gong = String(num);

      const flags = [];
      if (num === zfGong) flags.push(`<span class="qm-flag zf">符</span>`);
      if (num === zsGong) flags.push(`<span class="qm-flag zs">使</span>`);
      if (p.kongWang) flags.push(`<span class="qm-flag kw">空</span>`);
      if (p.yiMa) flags.push(`<span class="qm-flag">马</span>`);
      if (p.anGan) flags.push(`<span class="qm-flag">暗${escapeHtml(p.anGan)}</span>`);

      btn.innerHTML = `
        <div class="qm-cell-top">
          <span class="qm-shen">${escapeHtml(p.shen || (num === 5 ? "中枢" : ""))}</span>
          <span class="qm-jx ${jxClass(p.jiXiong)}">${escapeHtml(p.jiXiongText || "平")}</span>
        </div>
        <div class="qm-cell-mid">
          <span class="qm-xing">${escapeHtml(p.xing || (num === 5 ? "中五宫" : ""))}</span>
          <span class="qm-gan tian">${escapeHtml(p.tianGan || "")}</span>
        </div>
        <div class="qm-cell-bot">
          <span class="qm-men${p.menPo ? " po" : ""}">${escapeHtml(p.men || (num === 5 ? "寄坤" : ""))}${p.menPo ? " (迫)" : ""}</span>
          <span class="qm-gan di">${escapeHtml(p.diGan || "")}</span>
        </div>
        <div class="qm-cell-foot">
          <span>${escapeHtml(p.gongName || "")} · ${escapeHtml(p.direction || "")}</span>
          <span class="qm-flags">${flags.join("")}</span>
        </div>
      `;

      btn.addEventListener("click", () => {
        selectedGong = num;
        el.board.querySelectorAll(".qm-cell").forEach((c) => {
          c.classList.toggle("active", Number(c.dataset.gong) === num);
        });
        renderDetail(chart, num);
      });

      el.board.appendChild(btn);
    }
  }

  function renderDetail(chart, num) {
    const p = (chart.jiuGongAnalysis || {})[num];
    if (!p) {
      el.detail.innerHTML = `<p style="color:var(--ink-muted)">点击任意一格查看详情</p>`;
      return;
    }

    const keYingHtml = p.keYing
      ? `<strong>${escapeHtml(p.keYing.name || "")}</strong>（${escapeHtml(p.keYing.explain || "")}）`
      : "—";

    const tags = [];
    if (num === Number(chart.zhiFuGong)) tags.push("值符落宫");
    if (num === Number(chart.zhiShiGong)) tags.push("值使落宫");
    if (p.kongWang) tags.push("逢空亡");
    if (p.yiMa) tags.push("逢驿马");
    if (p.menPo) tags.push("门迫");

    el.detail.innerHTML = `
      <div class="qm-detail-head">
        <h2>${escapeHtml(p.gongName || "")}宫 · ${escapeHtml(p.direction || "")}</h2>
        <span class="qm-jx ${jxClass(p.jiXiong)}">${escapeHtml(p.jiXiongText || "平")}</span>
      </div>
      <div class="qm-detail-rows">
        <div class="qm-detail-row"><span class="qm-detail-key">天 / 地 / 暗</span><span><strong>${escapeHtml(p.tianGan || "—")}</strong> / ${escapeHtml(p.diGan || "—")} / ${escapeHtml(p.anGan || "—")}</span></div>
        <div class="qm-detail-row"><span class="qm-detail-key">八神</span><span>${escapeHtml(p.shen || "—")}${p.shenFeature ? `（${escapeHtml(p.shenFeature)}）` : ""}</span></div>
        <div class="qm-detail-row"><span class="qm-detail-key">九星</span><span>${escapeHtml(p.xing || "—")}${p.xingAlias ? `（${escapeHtml(p.xingAlias)}）` : ""}${p.xingFeature ? ` · ${escapeHtml(p.xingFeature)}` : ""}</span></div>
        <div class="qm-detail-row"><span class="qm-detail-key">八门</span><span>${escapeHtml(p.men || "—")}${p.menFeature ? ` · ${escapeHtml(p.menFeature)}` : ""}</span></div>
        <div class="qm-detail-row"><span class="qm-detail-key">十干克应</span><span>${keYingHtml}</span></div>
        ${p.xingGongRel || p.menGongRel ? `<div class="qm-detail-row"><span class="qm-detail-key">星门关系</span><span>星：${escapeHtml(p.xingGongRel || "—")} · 门：${escapeHtml(p.menGongRel || "—")}</span></div>` : ""}
        ${tags.length ? `<div class="qm-detail-row"><span class="qm-detail-key">特殊标记</span><span>${escapeHtml(tags.join("、"))}</span></div>` : ""}
      </div>
      <div class="qm-detail-explain">${escapeHtml(p.explain || "暂无说明")}</div>
    `;
  }

  function renderExtras(chart) {
    const geju = Array.isArray(chart.geju) ? chart.geju : [];
    if (geju.length) {
      el.patterns.innerHTML = geju
        .map(
          (g) => `
            <div class="qm-pattern-item">
              <div class="qm-pattern-head">
                <span class="qm-jx ${jxClass(g.jiXiong)}">${g.jiXiong === "ji" ? "吉格" : "凶格"}</span>
                <span>${escapeHtml(g.name || "")}</span>
                <span style="margin-left:auto;font-size:12px;color:var(--ink-muted);font-weight:400;">${escapeHtml(g.gong || "")}宫</span>
              </div>
              <div style="color:var(--ink-secondary);">${escapeHtml(g.explain || "")}</div>
            </div>
          `
        )
        .join("");
    } else {
      el.patterns.innerHTML = `<div style="color:var(--ink-muted);font-size:13.5px;">本盘未触发常见特殊格局。</div>`;
    }

    const sug = Array.isArray(chart.analysis?.suggestions) ? chart.analysis.suggestions : [];
    if (sug.length) {
      el.suggestions.innerHTML = `<ul class="feature-list">${sug.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>`;
    } else {
      el.suggestions.innerHTML = `<div style="color:var(--ink-muted);font-size:13.5px;">暂无额外建议。</div>`;
    }
  }

  function calculateAndRender(dateObj) {
    if (!window.QimenEngine || typeof window.QimenEngine.calculate !== "function") {
      el.board.innerHTML = `<div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--ink-muted)">排盘脚本没加载成功，请刷新页面重试。</div>`;
      return;
    }
    const date = dateObj || getSelectedDate();
    const chart = window.QimenEngine.calculate(date, {
      type: "四柱",
      method: "时家",
      purpose: el.purposeSelect.value || "综合",
      location: "默认位置"
    });
    lastChart = chart;
    if (chart.analysis?.bestGong) {
      selectedGong = Number(chart.analysis.bestGong) || Number(chart.zhiFuGong) || 1;
    } else if (chart.zhiFuGong) {
      selectedGong = Number(chart.zhiFuGong) || 1;
    }
    renderSummary(chart);
    renderBoard(chart);
    renderDetail(chart, selectedGong);
    renderExtras(chart);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const now = setInputsToNow();
    calculateAndRender(now);

    el.btnCalc.addEventListener("click", () => calculateAndRender(getSelectedDate()));
    el.btnNow.addEventListener("click", () => calculateAndRender(setInputsToNow()));
    el.purposeSelect.addEventListener("change", () => calculateAndRender(getSelectedDate()));
    el.dateInput.addEventListener("change", () => calculateAndRender(getSelectedDate()));
    el.timeInput.addEventListener("change", () => calculateAndRender(getSelectedDate()));
  });
})();
