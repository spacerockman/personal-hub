/* ============================================================
   Tool registry — exactly 3 focused entries:
   1. PTE Memory Helper (direct jump to external app)
   2. Audiobook Studio (runs as sub-page)
   3. Qimen Dunjia (runs as sub-page)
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
      zh: "跳转打开",
      en: "External"
    }
  },
  {
    id: "audiobook",
    external: false,
    category: "subpage",
    status: "tool",
    tone: "amber",
    href: "./tools/audiobook/",
    icon: "headphones",
    title: {
      zh: "有声书",
      en: "Audiobook Studio"
    },
    description: {
      zh: "导入或粘贴文字自动朗读，也支持直接打开本机音频文件收听；可调倍速、定时关闭、自动记住进度。",
      en: "Turn text into spoken chapters or play local audio files right inside this sub-page with speed control, sleep timer, and saved progress."
    },
    tags: {
      zh: ["站内运行", "自动朗读", "本地保存"],
      en: ["Sub-page", "Speech", "Local Save"]
    },
    badge: {
      zh: "站内子页面",
      en: "Sub-page"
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
      zh: "打开即用的九宫格排盘工具，支持实时排盘和自选时间，点击任意宫位可查看详细解读与格局分析。",
      en: "Instant 9-palace chart calculator inside this sub-page with live time, custom date/time, and click-to-inspect palace readings."
    },
    tags: {
      zh: ["站内运行", "实时排盘", "本地计算"],
      en: ["Sub-page", "Live Chart", "Local"]
    },
    badge: {
      zh: "站内子页面",
      en: "Sub-page"
    }
  }
];
