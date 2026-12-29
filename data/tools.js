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
    status: "live",
    tone: "amber",
    href: "https://jojo-audiobook.onrender.com",
    icon: "headphones",
    title: {
      zh: "听书 · 有声书",
      en: "Audiobook Studio"
    },
    description: {
      zh: "云端常驻的播客式听书服务，随时打开都能听已有书架和章节；打开后会自动唤醒家里电脑的语音模型来生成新章节。",
      en: "Cloud-hosted podcast audiobook service. Listen to your bookshelf anywhere; opening the page auto-wakes your home voice model for new chapters."
    },
    tags: {
      zh: ["云端直达", "已有书架", "自动唤醒模型"],
      en: ["Cloud App", "Bookshelf", "Auto-wake"]
    },
    badge: {
      zh: "在线跳转",
      en: "Online"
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
      zh: "奇门遁甲 · 玄坛金盘",
      en: "Qimen Dunjia · 3D Studio"
    },
    description: {
      zh: "置润/拆补转盘实时起局、九宫盘面与击刑灭象行动清单，内置 Three.js 立体罗盘、3D 灭象实战沙盘、6 步交互教程、内容 Review 与逐字稿。",
      en: "Interactive 3D Qimen Dunjia workspace with live Zhirun/Chaibu casting, 9-palace board, action checklist, 3D practice sandbox, and a 6-chapter guided tutorial."
    },
    tags: {
      zh: ["实时起局", "3D罗盘", "灭象沙盘", "交互教程"],
      en: ["Live Cast", "3D Compass", "Sandbox", "Tutorial"]
    },
    badge: {
      zh: "站内子页面",
      en: "Sub-page"
    }
  }
];
