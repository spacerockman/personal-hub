/* ============================================================
   Shared UI logic: theme toggle, language switch, icons, grid
   ============================================================ */

(function () {
  const ICONS = {
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h7"/><path d="M9 11h5"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
    pulse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
    cpu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`,
    headphones: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
    compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
    arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
  };

  window.HUB_ICONS = ICONS;

  const THEME_KEY = "jojo-hub-theme";
  const LANG_KEY = "jojo-hub-lang";

  function getInitialTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.innerHTML = theme === "dark" ? ICONS.sun : ICONS.moon;
      btn.setAttribute("aria-label", theme === "dark" ? "切换到浅色模式" : "切换到深色模式");
    });
  }

  function getInitialLang() {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === "en" ? "en" : "zh";
  }

  function applyLang(lang) {
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    localStorage.setItem(LANG_KEY, lang);
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.textContent = lang === "en" ? "中文" : "EN";
    });
    document.querySelectorAll("[data-zh][data-en]").forEach((el) => {
      el.textContent = lang === "en" ? el.dataset.en : el.dataset.zh;
    });
    document.querySelectorAll("[data-placeholder-zh][data-placeholder-en]").forEach((el) => {
      el.placeholder = lang === "en" ? el.dataset.placeholderEn : el.dataset.placeholderZh;
    });
    const titleEl = document.querySelector("title[data-zh][data-en]");
    if (titleEl) {
      document.title = lang === "en" ? titleEl.dataset.en : titleEl.dataset.zh;
    }
    if (typeof window.__hubRender === "function") {
      window.__hubRender(lang);
    }
  }

  // Apply immediately on DOM ready
  document.addEventListener("DOMContentLoaded", () => {
    let theme = getInitialTheme();
    let lang = getInitialLang();

    applyTheme(theme);
    applyLang(lang);

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        theme = theme === "dark" ? "light" : "dark";
        applyTheme(theme);
      });
    });

    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        lang = lang === "zh" ? "en" : "zh";
        applyLang(lang);
      });
    });
  });

  // Homepage grid controller
  window.initToolGrid = function () {
    const grid = document.getElementById("tool-grid");
    if (!grid || !Array.isArray(window.TOOL_HUB_DATA)) return;

    const searchInput = document.getElementById("tool-search");
    const filterButtons = Array.from(document.querySelectorAll(".filter-pill"));
    let activeFilter = "all";
    let searchTerm = "";

    const statTotal = document.getElementById("stat-total");
    const statReady = document.getElementById("stat-ready");
    const statOpen = document.getElementById("stat-open");

    const data = window.TOOL_HUB_DATA;
    if (statTotal) statTotal.textContent = String(data.length);
    if (statReady) {
      statReady.textContent = String(data.filter((item) => !item.external).length);
    }
    if (statOpen) {
      statOpen.textContent = String(data.filter((item) => item.external).length);
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function render(lang) {
      const q = searchTerm.trim().toLowerCase();
      const items = data.filter((item) => {
        const matchFilter =
          activeFilter === "all" ||
          (activeFilter === "ready"
            ? item.status === "live" || item.status === "tool"
            : item.category === activeFilter);
        if (!matchFilter) return false;
        if (!q) return true;
        const haystack = [
          item.title.zh,
          item.title.en,
          item.description.zh,
          item.description.en,
          ...(item.tags.zh || []),
          ...(item.tags.en || [])
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });

      if (items.length === 0) {
        grid.innerHTML = `<div class="empty-state">${
          lang === "en"
            ? "No matching tools found. Try a different keyword."
            : "没找到符合条件的工具，换个关键词试试吧。"
        }</div>`;
        return;
      }

      const ctaText = lang === "en" ? "Open page" : "进入子页面";

      grid.innerHTML = items
        .map((item) => {
          const isExternal = Boolean(item.external);
          const iconTone = item.tone && item.tone !== "neutral" ? ` ${item.tone}` : "";
          const tagsHtml = (item.tags[lang] || [])
            .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
            .join("");
          const cardCta = item.cta
            ? item.cta[lang]
            : isExternal
              ? lang === "en"
                ? "Open app"
                : "跳转到应用"
              : ctaText;
          const cardIcon = isExternal ? ICONS.external : ICONS.arrow;
          const linkAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";

          return `
            <a class="tool-card" href="${escapeHtml(item.href)}"${linkAttrs}>
              <div class="card-top">
                <span class="card-icon${iconTone}">${ICONS[item.icon] || ICONS.cpu}</span>
                <span class="badge ${escapeHtml(item.status)}">
                  <span class="badge-dot"></span>
                  ${escapeHtml(item.badge[lang])}
                </span>
              </div>
              <h3 class="card-title">${escapeHtml(item.title[lang])}</h3>
              <p class="card-desc">${escapeHtml(item.description[lang])}</p>
              <div class="card-footer">
                <div class="tags">${tagsHtml}</div>
                <span class="card-cta">${cardCta}${cardIcon}</span>
              </div>
            </a>
          `;
        })
        .join("");
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter || "all";
        filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
        render(getInitialLang());
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchTerm = e.target.value || "";
        render(getInitialLang());
      });
      document.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          searchInput.focus();
        }
      });
    }

    window.__hubRender = render;
    render(getInitialLang());
  };
})();
