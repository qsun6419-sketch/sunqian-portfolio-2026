# 电子作品集翻页书（Portfolio Flipbook）

一个极简深色美术馆风格的电子作品集网站：把左右拼接的跨页 PDF 拆分成单张横向 A4 页面，以真实书页翻动效果（页面弯曲、翻页轨迹、动态阴影、中央书脊）在网页中呈现。

技术栈：Vite + React 18 + TypeScript + react-pageflip（StPageFlip）+ sharp + pdfjs-dist。

---

## 一、安装依赖

要求 Node.js ≥ 18（本项目在 Node 24 上验证通过）。

```bash
npm install
```

## 二、放入 PDF 并拆分

1. 把作品集 PDF 放到 `public/source/portfolio.pdf`（文件名必须是 `portfolio.pdf`）。

   PDF 约定：**每一页是两张横向 A4 左右拼接的跨页**；**第 1 页是封面展开图（左半 = 封底，右半 = 封面）**。

2. 执行拆分脚本：

```bash
npm run process-pdf
```

脚本会：

- 把每个跨页渲染成高清位图并沿宽度 50% 精确拆成左右两半（单页宽 2000px，严格 297:210，不拉伸不裁切）；
- 按 **封面（P1 右半）→ 内页（P2 左、P2 右……）→ 封底（P1 左半，在最后）** 的顺序输出到 `public/pages/page-XXX.webp`（WebP quality 90）；
- 生成约 360px 宽的缩略图到 `public/thumbnails/thumb-XXX.webp`；
- 每次运行先清空旧的 `page-*.webp` / `thumb-*.webp`，并自动重新生成 `src/data/pages.ts`；
- 原始 PDF 始终保留在 `public/source/portfolio.pdf`，供网页「下载原始 PDF」按钮使用。

**替换新版 PDF 的方法**：直接用新文件覆盖 `public/source/portfolio.pdf`，再执行一次 `npm run process-pdf` 即可，无需改任何代码。

## 三、运行开发服务器

```bash
npm run dev
```

指定端口 / 监听局域网（Vite 会转发 CLI 参数）：

```bash
npm run dev -- --port 7100
npm run dev -- --host 0.0.0.0 --port 7100
```

打开终端里显示的地址（默认 http://localhost:5173）。

## 四、正式构建

```bash
npm run build      # 输出到 dist/（含 tsc 类型检查）
npm run preview    # 本地预览构建产物
```

注意：构建产物体积包含 `public/pages` 与 `public/thumbnails` 中的全部图片，部署时一并上传。

## 五、部署

### GitHub Pages（本项目当前部署方式）

**本项目已部署到 GitHub Pages**：

- 在线地址：<https://qsun6419-sketch.github.io/sunqian-portfolio-2026/>
- 仓库地址：<https://github.com/qsun6419-sketch/sunqian-portfolio-2026>
- 说明：`main` 分支存放源码，`gh-pages` 分支存放 `dist/` 构建产物；`vite.config.ts` 已设置 `base: '/sunqian-portfolio-2026/'`，页面图片与 PDF 均使用相对路径，子路径下可正常访问。

**以后更新作品的步骤**：

```bash
# 1. 替换 public/source/portfolio.pdf 后重新拆分（如只是改代码/样式可跳过）
npm run process-pdf

# 2. 提交源码到 main 分支
git add -A && git commit -m "更新内容" && git push origin main

# 3. 重新构建并把 dist/ 推到 gh-pages 分支
npm run build
git worktree add --detach ../.tmp-gh-pages
cd ../.tmp-gh-pages && git checkout gh-pages
git rm -rf . > /dev/null 2>&1
cp -r ../portfolio-flipbook/dist/* . && touch .nojekyll
git add -A && git commit -m "更新部署产物" && git push origin gh-pages
cd ../portfolio-flipbook && git worktree remove ../.tmp-gh-pages --force
```

推送后约 1–2 分钟线上自动更新。

### 部署到其他平台（备选）

**Vercel**：导入仓库 → Framework 选 Vite → Build Command `npm run build` → Output `dist`（部署到根路径时记得把 `vite.config.ts` 的 `base` 改回 `'/'`）。

**Netlify**：Build command `npm run build`，Publish directory `dist`（同样需把 `base` 改回 `'/'`），或本地 `npx netlify deploy --prod --dir=dist`。

## 六、常用自定义

| 需求 | 修改位置 |
| --- | --- |
| 姓名 / 英文名 / 年份 / 作品集标题 / 下载文件名 | `src/config.ts` |
| 背景色、文字色、细线颜色 | `src/index.css` 顶部 `:root` 变量（`--bg` 等） |
| 书本最大尺寸 / 单双页切换阈值 | `src/hooks/useResponsiveBookSize.ts`（`0.9`、`768`、`340` 等常量） |
| 翻页速度（默认 800ms） | `src/App.tsx` 顶部 `FLIPPING_TIME` |
| 刷新后是否回到上次页码 | `src/data/pages.ts` 中 `restorePageOnReload`（默认 `false` = 刷新回封面；重新运行拆分脚本会按 `scripts/process-pdf.mjs` 模板重置，如需固定为 `true` 请同时修改模板） |
| 拆分后单页宽度（默认 2000px） | `scripts/process-pdf.mjs` 中 `TARGET_HALF_WIDTH` |
| 缩略图宽度（默认 360px） | `scripts/process-pdf.mjs` 中 `THUMB_WIDTH` |

## 七、交互说明

- **翻页**：拖拽页面边缘 / 角落、点击书本左右外缘、键盘 ← / →、底部按钮、触摸滑动；
- **目录**：底部控制栏网格图标打开缩略图抽屉，点击跳转，Esc 或点击外部关闭；
- **缩放**：控制栏 ± 按钮（以书本中心缩放），圆形箭头恢复 100%；
- **全屏**：右上角或控制栏按钮，Esc 退出；
- **记忆页码**：默认刷新后回到封面；在 `src/data/pages.ts` 将 `restorePageOnReload` 改为 `true` 可恢复上次阅读页；
- **下载**：控制栏下载按钮获取原始 PDF。

## 八、目录结构

```
portfolio-flipbook/
├─ public/
│  ├─ source/portfolio.pdf     # 原始 PDF（请勿删除）
│  ├─ pages/page-XXX.webp      # 拆分清单页（脚本生成）
│  └─ thumbnails/thumb-XXX.webp# 缩略图（脚本生成）
├─ scripts/process-pdf.mjs     # PDF 渲染 / 拆分 / 数据生成脚本
├─ src/
│  ├─ components/              # 书本、控制栏、抽屉、页头、加载屏
│  ├─ hooks/                   # 响应式尺寸 / 键盘导航 / 图片预加载
│  ├─ utils/portfolioLoader.ts # 页码记忆、图片预加载工具
│  ├─ data/pages.ts            # 页面数据（脚本生成，勿手改）
│  ├─ config.ts                # 姓名、年份、标题等站点信息
│  ├─ App.tsx / App.css / main.tsx / index.css
├─ index.html / vite.config.ts / tsconfig.json / package.json
└─ README.md
```

## 九、实现要点（排查问题时参考）

- 翻页库使用 `react-pageflip`（StPageFlip 的 React 封装）。`main.tsx` **刻意不使用 StrictMode**，避免开发环境双挂载导致翻页实例错乱。
- `width` / `height` 传入的是**单张横向 A4 页**尺寸（严格 297:210），不是双页宽度。
- StPageFlip 的尺寸与单双页设置只在构造时生效，窗口尺寸变化时通过 React `key` 重新挂载书本，并用 `startPage` 恢复当前页。
- 双页模式下封面贴右半侧、封底贴左半侧：通过容器 `translateX(±pageWidth/2)` 平滑补偿实现视觉居中。
- 封面 / 封底使用 `data-density="hard"`（硬皮），内页为软页（翻动时自然弯曲）。
- 尊重系统 `prefers-reduced-motion`：开启后翻页动画时长降为 0。
