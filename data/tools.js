/* ============================================================
   Tool registry — 3 focused entries:
   1. PTE Memory Helper (direct jump to hosted standalone app)
   2. Audiobook ("听书") (direct jump to home Wi-Fi app at 192.168.0.253:8787)
   3. Qimen Dunjia (runs directly as built-in sub-page)
   ============================================================ */

window.TOOL_HUB_DATA = [
  {
    id: "pte-memory",
    external: true,
    category: "external",
    status: "live",
    tone: "teal",
    href: "https://pte-memory.onrender.com",
    icon: "book",
    title: {
      zh: "PTE 记忆助手",
      en: "PTE Memory Helper"
    },
    description: {
      zh: "按遗忘曲线自动安排复习的英语学习工具，点开直接跳转到独立在线应用（需要账号密码登录）。",
      en: "Spaced-repetition English practice app. Click to jump directly to the live standalone app (sign-in required)."
    },
    tags: {
      zh: ["独立应用", "需要登录", "云端同步"],
      en: ["External App", "Sign-in", "Cloud Sync"]
    },
    badge: {
      zh: "在线跳转",
      en: "Online"
    },
    cta: {
      zh: "打开应用",
      en: "Open app"
    }
  },
  {
    id: "audiobook",
    external: true,
    category: "external",
    status: "tool",
    tone: "amber",
    href: "http://192.168.0.253:8787/",
    icon: "headphones",
    title: {
      zh: "听书 · 有声书",
      en: "Audiobook (Home)"
    },
    description: {
      zh: "连上家里的无线网后，点开直接进入你做好的“听书”页面（显卡声音加速，保留你的书架和进度）。",
      en: "Opens your existing home audiobook server (GPU-accelerated voices, bookshelf, and progress). Available on home Wi-Fi."
    },
    tags: {
      zh: ["家里无线网", "已有书架", "显卡朗读"],
      en: ["Home Wi-Fi", "Bookshelf", "GPU Voices"]
    },
    badge: {
      zh: "家里直连",
      en: "Home LAN"
    },
    cta: {
      zh: "打开听书",
      en: "Open app"
    }
  },
  {
    id: "qimen",
    external: false,
    category: "subpage",
    status: "tool",
    tone: "blue",
    href: "./tools/qimen/",
    icon: "compass",
    title: {
      zh: "奇门遁甲",
      en: "Qimen Dunjia"
    },
    description: {
      zh: "打开即用的九宫格排盘工具，使用你本地的同一套算法直接在浏览器里计算，出门也能随时打开。",
      en: "Instant 9-palace chart calculator built right into this sub-page using the same engine — works anywhere."
    },
    tags: {
      zh: ["站内运行", "实时排盘", "随时可用"],
      en: ["Sub-page", "Live Chart", "Anywhere"]
    },
    badge: {
      zh: "站内子页面",
      en: "Sub-page"
    }
  }
];
