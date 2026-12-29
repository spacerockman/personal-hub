/* ============================================================
   Tool registry — add or edit tools here in one place!
   Each tool card opens its own dedicated sub-page under /tools/
   ============================================================ */

window.TOOL_HUB_DATA = [
  {
    id: "pte-memory",
    featured: true,
    category: "learning",
    status: "live",
    tone: "teal",
    href: "./tools/pte-memory/",
    icon: "book",
    title: {
      zh: "PTE 记忆助手",
      en: "PTE Memory Helper"
    },
    description: {
      zh: "按遗忘曲线自动安排复习的英语学习工具，支持听写校对、写作思路练习、拼写训练和词典查询，学习进度会自动保存到云端。",
      en: "Spaced-repetition English practice app covering dictation check, essay outlines, spelling drills, and cloud-synced progress."
    },
    tags: {
      zh: ["在线可用", "需要登录", "云端同步"],
      en: ["Live App", "Sign-in", "Cloud Sync"]
    },
    badge: {
      zh: "在线运行",
      en: "Live"
    }
  },
  {
    id: "audiobook",
    featured: false,
    category: "learning",
    status: "tool",
    tone: "amber",
    href: "./tools/audiobook/",
    icon: "headphones",
    title: {
      zh: "有声书小工具",
      en: "Audiobook Studio"
    },
    description: {
      zh: "导入文字或文章自动朗读，也支持直接打开本机声音文件收听；可调倍速、定时关闭、自动记住听到哪。",
      en: "Turn text into audio with automatic chapter detection and sleep timer, or play local audio files with saved progress."
    },
    tags: {
      zh: ["打开即用", "自动朗读", "本地保存"],
      en: ["Ready Now", "Speech", "Local Save"]
    },
    badge: {
      zh: "网页直用",
      en: "Web Tool"
    }
  },
  {
    id: "quickedit",
    featured: false,
    category: "utility",
    status: "tool",
    tone: "blue",
    href: "./tools/quickedit/",
    icon: "edit",
    title: {
      zh: "随手记 · 快速编辑器",
      en: "QuickEdit Scratchpad"
    },
    description: {
      zh: "打开就能用的网页文字和排版编辑器，实时预览、字数统计、自动保存在浏览器里，不上传任何内容。",
      en: "Instant browser-based text and Markdown editor with live preview, word count, and local auto-save."
    },
    tags: {
      zh: ["打开即用", "本地保存"],
      en: ["Ready Now", "Local Save"]
    },
    badge: {
      zh: "网页直用",
      en: "Web Tool"
    }
  },
  {
    id: "opspulse-mlops",
    featured: false,
    category: "ai",
    status: "open",
    tone: "neutral",
    href: "./tools/opspulse-mlops/",
    icon: "pulse",
    title: {
      zh: "OpsPulse 异常检测平台",
      en: "OpsPulse MLOps"
    },
    description: {
      zh: "面向线上服务的异常监测与智能故障分析项目，帮助提前发现风险、自动整理初步排查结果。",
      en: "Anomaly detection, drift monitoring, and AI-assisted incident triage platform for production services."
    },
    tags: {
      zh: ["开源代码", "智能运维"],
      en: ["Open Source", "MLOps"]
    },
    badge: {
      zh: "开源项目",
      en: "Open Source"
    }
  },
  {
    id: "local-llm-agents",
    featured: false,
    category: "ai",
    status: "open",
    tone: "neutral",
    href: "./tools/local-llm-agents/",
    icon: "cpu",
    title: {
      zh: "本地大模型助手工具",
      en: "Local LLM Agents"
    },
    description: {
      zh: "在自己电脑上运行智能助手的脚本和实验工具集合，方便快速试用不同的本地模型流程。",
      en: "Scripts and experiments for running local language-model agents directly on your own machine."
    },
    tags: {
      zh: ["开源代码", "本地运行"],
      en: ["Open Source", "Local"]
    },
    badge: {
      zh: "开源项目",
      en: "Open Source"
    }
  }
];
