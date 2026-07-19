// 本文件由 scripts/process-pdf.mjs 自动生成，请勿手动修改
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
export const bookPages: BookPageData[] = [
  {
    "index": 1,
    "src": "/pages/page-001.webp",
    "thumbnail": "/thumbnails/thumb-001.webp",
    "role": "cover"
  },
  {
    "index": 2,
    "src": "/pages/page-002.webp",
    "thumbnail": "/thumbnails/thumb-002.webp",
    "role": "inner"
  },
  {
    "index": 3,
    "src": "/pages/page-003.webp",
    "thumbnail": "/thumbnails/thumb-003.webp",
    "role": "inner"
  },
  {
    "index": 4,
    "src": "/pages/page-004.webp",
    "thumbnail": "/thumbnails/thumb-004.webp",
    "role": "inner"
  },
  {
    "index": 5,
    "src": "/pages/page-005.webp",
    "thumbnail": "/thumbnails/thumb-005.webp",
    "role": "inner"
  },
  {
    "index": 6,
    "src": "/pages/page-006.webp",
    "thumbnail": "/thumbnails/thumb-006.webp",
    "role": "inner"
  },
  {
    "index": 7,
    "src": "/pages/page-007.webp",
    "thumbnail": "/thumbnails/thumb-007.webp",
    "role": "inner"
  },
  {
    "index": 8,
    "src": "/pages/page-008.webp",
    "thumbnail": "/thumbnails/thumb-008.webp",
    "role": "inner"
  },
  {
    "index": 9,
    "src": "/pages/page-009.webp",
    "thumbnail": "/thumbnails/thumb-009.webp",
    "role": "inner"
  },
  {
    "index": 10,
    "src": "/pages/page-010.webp",
    "thumbnail": "/thumbnails/thumb-010.webp",
    "role": "inner"
  },
  {
    "index": 11,
    "src": "/pages/page-011.webp",
    "thumbnail": "/thumbnails/thumb-011.webp",
    "role": "inner"
  },
  {
    "index": 12,
    "src": "/pages/page-012.webp",
    "thumbnail": "/thumbnails/thumb-012.webp",
    "role": "inner"
  },
  {
    "index": 13,
    "src": "/pages/page-013.webp",
    "thumbnail": "/thumbnails/thumb-013.webp",
    "role": "inner"
  },
  {
    "index": 14,
    "src": "/pages/page-014.webp",
    "thumbnail": "/thumbnails/thumb-014.webp",
    "role": "inner"
  },
  {
    "index": 15,
    "src": "/pages/page-015.webp",
    "thumbnail": "/thumbnails/thumb-015.webp",
    "role": "inner"
  },
  {
    "index": 16,
    "src": "/pages/page-016.webp",
    "thumbnail": "/thumbnails/thumb-016.webp",
    "role": "inner"
  },
  {
    "index": 17,
    "src": "/pages/page-017.webp",
    "thumbnail": "/thumbnails/thumb-017.webp",
    "role": "inner"
  },
  {
    "index": 18,
    "src": "/pages/page-018.webp",
    "thumbnail": "/thumbnails/thumb-018.webp",
    "role": "inner"
  },
  {
    "index": 19,
    "src": "/pages/page-019.webp",
    "thumbnail": "/thumbnails/thumb-019.webp",
    "role": "inner"
  },
  {
    "index": 20,
    "src": "/pages/page-020.webp",
    "thumbnail": "/thumbnails/thumb-020.webp",
    "role": "inner"
  },
  {
    "index": 21,
    "src": "/pages/page-021.webp",
    "thumbnail": "/thumbnails/thumb-021.webp",
    "role": "inner"
  },
  {
    "index": 22,
    "src": "/pages/page-022.webp",
    "thumbnail": "/thumbnails/thumb-022.webp",
    "role": "inner"
  },
  {
    "index": 23,
    "src": "/pages/page-023.webp",
    "thumbnail": "/thumbnails/thumb-023.webp",
    "role": "inner"
  },
  {
    "index": 24,
    "src": "/pages/page-024.webp",
    "thumbnail": "/thumbnails/thumb-024.webp",
    "role": "inner"
  },
  {
    "index": 25,
    "src": "/pages/page-025.webp",
    "thumbnail": "/thumbnails/thumb-025.webp",
    "role": "inner"
  },
  {
    "index": 26,
    "src": "/pages/page-026.webp",
    "thumbnail": "/thumbnails/thumb-026.webp",
    "role": "inner"
  },
  {
    "index": 27,
    "src": "/pages/page-027.webp",
    "thumbnail": "/thumbnails/thumb-027.webp",
    "role": "inner"
  },
  {
    "index": 28,
    "src": "/pages/page-028.webp",
    "thumbnail": "/thumbnails/thumb-028.webp",
    "role": "inner"
  },
  {
    "index": 29,
    "src": "/pages/page-029.webp",
    "thumbnail": "/thumbnails/thumb-029.webp",
    "role": "inner"
  },
  {
    "index": 30,
    "src": "/pages/page-030.webp",
    "thumbnail": "/thumbnails/thumb-030.webp",
    "role": "inner"
  },
  {
    "index": 31,
    "src": "/pages/page-031.webp",
    "thumbnail": "/thumbnails/thumb-031.webp",
    "role": "inner"
  },
  {
    "index": 32,
    "src": "/pages/page-032.webp",
    "thumbnail": "/thumbnails/thumb-032.webp",
    "role": "inner"
  },
  {
    "index": 33,
    "src": "/pages/page-033.webp",
    "thumbnail": "/thumbnails/thumb-033.webp",
    "role": "inner"
  },
  {
    "index": 34,
    "src": "/pages/page-034.webp",
    "thumbnail": "/thumbnails/thumb-034.webp",
    "role": "inner"
  },
  {
    "index": 35,
    "src": "/pages/page-035.webp",
    "thumbnail": "/thumbnails/thumb-035.webp",
    "role": "inner"
  },
  {
    "index": 36,
    "src": "/pages/page-036.webp",
    "thumbnail": "/thumbnails/thumb-036.webp",
    "role": "inner"
  },
  {
    "index": 37,
    "src": "/pages/page-037.webp",
    "thumbnail": "/thumbnails/thumb-037.webp",
    "role": "inner"
  },
  {
    "index": 38,
    "src": "/pages/page-038.webp",
    "thumbnail": "/thumbnails/thumb-038.webp",
    "role": "inner"
  },
  {
    "index": 39,
    "src": "/pages/page-039.webp",
    "thumbnail": "/thumbnails/thumb-039.webp",
    "role": "inner"
  },
  {
    "index": 40,
    "src": "/pages/page-040.webp",
    "thumbnail": "/thumbnails/thumb-040.webp",
    "role": "inner"
  },
  {
    "index": 41,
    "src": "/pages/page-041.webp",
    "thumbnail": "/thumbnails/thumb-041.webp",
    "role": "inner"
  },
  {
    "index": 42,
    "src": "/pages/page-042.webp",
    "thumbnail": "/thumbnails/thumb-042.webp",
    "role": "back"
  }
];

/** 书页总数 */
export const totalPages = 42;
