/**
 * PDF 拆分脚本：将「跨页拼接」的作品集 PDF 拆分为单张横向 A4 页面
 *
 * 背景约定（以用户明确指正为准）：
 * - PDF 每一页 = 两张横向 A4（297:210）左右拼接的跨页（整页约 594:210）
 * - PDF 第 1 页是封面展开图：左半 = 封面（Made in 2026 / PORTFOLIO 大字页），
 *   右半 = 封底（From Spatial Thinking to Intelligent Interaction 艺术图）
 *
 * 输出顺序：
 *   page-001 = PDF 第1页左半（封面）
 *   page-002 = PDF 第2页左半，page-003 = PDF 第2页右半 ……（内页依次）
 *   最后一页 = PDF 第1页右半（封底）
 *
 * 输出位置：
 *   public/pages/page-XXX.webp       高清单页（宽 1800–2400px，quality 90）
 *   public/thumbnails/thumb-XXX.webp 缩略图（宽约 360px）
 *   src/data/pages.ts                页面数据（自动生成，请勿手改）
 */
import { createCanvas, DOMMatrix, Path2D, ImageData } from '@napi-rs/canvas';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// pdfjs 在 Node 环境需要的全局 polyfill（@napi-rs/canvas 提供实现）
if (!globalThis.DOMMatrix) globalThis.DOMMatrix = DOMMatrix;
if (!globalThis.Path2D) globalThis.Path2D = Path2D;
if (!globalThis.ImageData) globalThis.ImageData = ImageData;

const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PDF_PATH = path.join(ROOT, 'public', 'source', 'portfolio.pdf');
const PAGES_DIR = path.join(ROOT, 'public', 'pages');
const THUMBS_DIR = path.join(ROOT, 'public', 'thumbnails');
const DATA_FILE = path.join(ROOT, 'src', 'data', 'pages.ts');

// 拆分后单页目标宽度（1800–2400px 区间）
const TARGET_HALF_WIDTH = 2000;
// 缩略图宽度
const THUMB_WIDTH = 360;

/** 清空目录中旧的 page-*.webp / thumb-*.webp，防止换 PDF 后残留 */
function cleanDir(dir, prefix) {
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) {
    if (f.startsWith(prefix) && f.endsWith('.webp')) {
      fs.unlinkSync(path.join(dir, f));
    }
  }
}

/** 渲染 PDF 某一页为 PNG Buffer */
async function renderPage(doc, pageNum, scale) {
  const page = await doc.getPage(pageNum);
  const viewport = page.getViewport({ scale });
  const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
  const context = canvas.getContext('2d');
  await page.render({ canvasContext: context, viewport }).promise;
  page.cleanup();
  return { buffer: canvas.toBuffer('image/png'), width: canvas.width, height: canvas.height };
}

async function main() {
  if (!fs.existsSync(PDF_PATH)) {
    console.error(`未找到 PDF：${PDF_PATH}`);
    process.exit(1);
  }

  cleanDir(PAGES_DIR, 'page-');
  cleanDir(THUMBS_DIR, 'thumb-');

  const data = new Uint8Array(fs.readFileSync(PDF_PATH));
  const doc = await pdfjsLib.getDocument({
    data,
    // Node 环境关闭 worker 与字体加载，提升稳定性
    disableWorker: true,
    isEvalSupported: false,
    disableFontFace: true,
  }).promise;

  const totalPdfPages = doc.numPages;
  console.log(`PDF 原始总页数（跨页数）：${totalPdfPages}`);

  // 计算渲染比例：让拆分后的单页宽度 ≈ TARGET_HALF_WIDTH
  const firstPage = await doc.getPage(1);
  const baseViewport = firstPage.getViewport({ scale: 1 });
  firstPage.cleanup();
  const scale = (TARGET_HALF_WIDTH * 2) / baseViewport.width;
  console.log(
    `跨页原始尺寸：${Math.round(baseViewport.width)}x${Math.round(baseViewport.height)} pt，` +
    `渲染比例 ${scale.toFixed(3)}，目标单页宽度 ${TARGET_HALF_WIDTH}px`
  );

  // 预先渲染全部跨页（内存足够：单张约 4000x1414 px）
  const rendered = [];
  for (let i = 1; i <= totalPdfPages; i++) {
    const r = await renderPage(doc, i, scale);
    rendered.push(r);
    process.stdout.write(`\r渲染跨页 ${i}/${totalPdfPages}`);
  }
  console.log('\n全部跨页渲染完成，开始拆分输出……');

  // 组装输出顺序：封面(P1左) → 内页(P2左,P2右,...) → 封底(P1右)
  // half: 0 = 左半, 1 = 右半
  const jobs = [];
  jobs.push({ pdfPage: 0, half: 0, role: 'cover' });
  for (let p = 1; p < totalPdfPages; p++) {
    jobs.push({ pdfPage: p, half: 0, role: 'inner' });
    jobs.push({ pdfPage: p, half: 1, role: 'inner' });
  }
  jobs.push({ pdfPage: 0, half: 1, role: 'back' });

  const totalSinglePages = jobs.length;
  const pageEntries = [];

  for (let i = 0; i < jobs.length; i++) {
    const { pdfPage, half, role } = jobs[i];
    const { buffer, width, height } = rendered[pdfPage];
    const halfWidth = Math.floor(width / 2);
    const left = half === 0 ? 0 : width - halfWidth;

    const index = i + 1;
    const num = String(index).padStart(3, '0');
    const pageFile = `page-${num}.webp`;
    const thumbFile = `thumb-${num}.webp`;

    const halfImage = sharp(buffer).extract({ left, top: 0, width: halfWidth, height });

    await halfImage.clone().webp({ quality: 90 }).toFile(path.join(PAGES_DIR, pageFile));
    await halfImage.clone().resize({ width: THUMB_WIDTH }).webp({ quality: 80 }).toFile(path.join(THUMBS_DIR, thumbFile));

    // 注意：使用相对路径（不带前导 /），保证部署到子路径（如 GitHub Pages /仓库名/）时资源可访问
    pageEntries.push({
      index,
      src: `pages/${pageFile}`,
      thumbnail: `thumbnails/${thumbFile}`,
      role, // cover | inner | back
    });
    process.stdout.write(`\r输出单页 ${index}/${totalSinglePages}（${role}）`);
  }

  console.log('\n');

  // 生成 src/data/pages.ts
  const cover = pageEntries[0];
  const back = pageEntries[pageEntries.length - 1];
  const tsContent = `// 本文件由 scripts/process-pdf.mjs 自动生成，请勿手动修改
// 重新拆分 PDF 请运行：npm run process-pdf

/** 单个书页的数据结构 */
export interface BookPageData {
  /** 页序（从 1 开始） */
  index: number;
  /** 高清页面图片路径 */
  src: string;
  /** 缩略图路径 */
  thumbnail: string;
  /** 页面角色：cover=封面 inner=内页 back=封底 */
  role: 'cover' | 'inner' | 'back';
}

/** 刷新后是否恢复上次阅读的页码（false = 刷新后回到封面，推荐保持 false） */
export const restorePageOnReload = false;

/** 全部书页（封面在最前，封底在最后，不含任何技术空白页） */
export const bookPages: BookPageData[] = ${JSON.stringify(pageEntries, null, 2)};

/** 书页总数 */
export const totalPages = ${totalSinglePages};
`;
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, tsContent, 'utf8');

  // 汇总输出
  console.log('========== 处理完成 ==========');
  console.log(`PDF 原始总页数（跨页数）：${totalPdfPages}`);
  console.log(`电子书单页总数：${totalSinglePages}`);
  console.log(`封面：${cover.src}（PDF 第1页左半）`);
  console.log(`封底：${back.src}（PDF 第1页右半，位于最后一页）`);
  console.log(`内页数量：${totalSinglePages - 2}`);
  console.log(
    '最终排列顺序：' +
    pageEntries
      .map((p) => {
        const job = jobs[p.index - 1];
        return `#${p.index}[P${job.pdfPage + 1}${job.half === 0 ? '左' : '右'}]`;
      })
      .join(' → ')
  );
}

main().catch((err) => {
  console.error('处理失败：', err);
  process.exit(1);
});
