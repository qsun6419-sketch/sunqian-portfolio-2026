/**
 * 作品集加载工具：localStorage 记忆页码、图片预加载等。
 */

const STORAGE_KEY = 'portfolio-flipbook:current-page';

/** 将页码钳制在合法范围内 */
export function clampPage(index: number, total: number): number {
  if (Number.isNaN(index)) return 0;
  return Math.min(Math.max(0, index), Math.max(0, total - 1));
}

/** 读取上次阅读的页码（0 基）。读取失败或越界时回到封面（0）。 */
export function loadStoredPage(total: number): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return 0;
    return clampPage(parseInt(raw, 10), total);
  } catch {
    return 0;
  }
}

/** 记住当前页码 */
export function storePage(index: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(index));
  } catch {
    // 隐私模式等场景下静默失败，不影响阅读
  }
}

/** 预加载一张图片，成功/失败都会 resolve（失败不阻塞阅读） */
export function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}
