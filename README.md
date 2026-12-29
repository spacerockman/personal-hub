# JOJO 个人工具主页

这是统一收集和打开所有个人工具的纯网页主页，点开任意卡片即可进入对应的独立子页面。

## 当前收录的 3 个工具

- **PTE 记忆助手**：卡片直接跳转到独立应用 `https://pte-memory.onrender.com`
- **听书 · 有声书**：卡片直接跳转到云端服务 `https://jojo-audiobook.onrender.com`（通过反向转发按需自动唤醒家里电脑语音模型）
- **奇门遁甲（玄坛金盘）**：站内子页面 `tools/qimen/`（置润/拆补实时排盘引擎、Three.js 三维罗盘、3D 灭象实战沙盘、6 步交互教程、内容 Review 与逐字稿，纯浏览器本地运行；前端静态产物构建自 Vite + React + Three.js 源码）

## 目录说明

- `index.html`：主页总入口
- `data/tools.js`：工具清单（首页卡片内容、分类、状态都在这里维护）
- `assets/styles.css`：统一外观样式（支持浅色和深色切换）
- `assets/app.js`：筛选、搜索、主题与中英文切换
- `tools/<工具名>/index.html`：每个工具独立的子页面

## 以后怎么新增一个工具

1. 在 `tools/` 下新建一个文件夹，放进你的子页面 `index.html`（比如 `tools/my-tool/index.html`）。
2. 在 `data/tools.js` 数组里新增一项，`href` 填 `"./tools/my-tool/"`。
3. 推送更新到代码网站后，托管网站会自动更新上线。

## 本地预览

直接用浏览器打开 `index.html`，或在当前文件夹运行：

```bash
python3 -m http.server 8000
```

然后打开 `http://localhost:8000` 查看效果。
