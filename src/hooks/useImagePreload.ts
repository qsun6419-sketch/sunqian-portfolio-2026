import { useEffect, useRef } from 'react';
import type { BookPageData } from '../data/pages';
import { preloadImage } from '../utils/portfolioLoader';

/** 当前页前后各预加载的页数 */
const PRELOAD_RANGE = 3;

/**
 * 图片预加载：
 * - 始终保证封面已加载
 * - 当前页前后各 PRELOAD_RANGE 页提前加载（浏览器 HTTP 缓存去重）
 * - 用 Set 记录已发起过请求的地址，避免重复 new Image()
 */
export function useImagePreload(pages: BookPageData[], currentPage: number): void {
  const requestedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const requested = requestedRef.current;
    const want = new Set<number>([0, currentPage]);
    for (let i = 1; i <= PRELOAD_RANGE; i++) {
      want.add(currentPage - i);
      want.add(currentPage + i);
    }
    want.forEach((idx) => {
      if (idx < 0 || idx >= pages.length) return;
      const src = pages[idx].src;
      if (!requested.has(src)) {
        requested.add(src);
        void preloadImage(src);
      }
    });
  }, [pages, currentPage]);
}
