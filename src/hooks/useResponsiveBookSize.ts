import { useEffect, useState } from 'react';

/**
 * 响应式书本尺寸计算：
 * - 单页严格保持横向 A4 比例 297:210（宽高比 ≈ 1.4143）
 * - 桌面端双页（landscape），窄屏 / 空间不足时切换单页（portrait）
 * - 可用空间扣除顶部信息区（64px）、底部控制栏（84px）与安全留白
 */

/** 单页宽高比 297:210 */
export const PAGE_RATIO = 297 / 210;

/** 顶部信息区高度 */
const HEADER_H = 52;
/** 底部控制栏高度（含留白） */
const CONTROLS_H = 68;
/** 上下额外安全留白 */
const SAFE_Y = 16;
/** 左右安全留白 */
const SAFE_X = 24;

export interface BookSize {
  /** 单页宽度（px） */
  pageWidth: number;
  /** 单页高度（px） */
  pageHeight: number;
  /** true = 单页模式（手机/竖屏/空间不足），false = 双页模式 */
  usePortrait: boolean;
}

function compute(vw: number, vh: number): BookSize {
  const availW = Math.max(280, vw - SAFE_X * 2);
  const availH = Math.max(200, vh - HEADER_H - CONTROLS_H - SAFE_Y);

  // 窄屏直接单页（用满约 95% 宽度）
  if (availW < 768) {
    const pageWidth = Math.floor(Math.min(availW * 0.95, availH * PAGE_RATIO));
    return { pageWidth, pageHeight: Math.floor(pageWidth / PAGE_RATIO), usePortrait: true };
  }

  // 双页：整体书宽约占可用宽度 90%，页高不超过可用高度
  const maxBookW = availW * 0.9;
  let pageWidth = maxBookW / 2;
  let pageHeight = pageWidth / PAGE_RATIO;
  if (pageHeight > availH) {
    pageHeight = availH;
    pageWidth = pageHeight * PAGE_RATIO;
  }

  // 双页模式下若单页过窄（<340px），阅读体验差，降级为单页
  if (pageWidth < 340) {
    const pw = Math.floor(Math.min(availW * 0.95, availH * PAGE_RATIO));
    return { pageWidth: pw, pageHeight: Math.floor(pw / PAGE_RATIO), usePortrait: true };
  }

  return {
    pageWidth: Math.floor(pageWidth),
    pageHeight: Math.floor(pageHeight),
    usePortrait: false,
  };
}

export function useResponsiveBookSize(): BookSize {
  const [size, setSize] = useState<BookSize>(() =>
    compute(window.innerWidth, window.innerHeight)
  );

  useEffect(() => {
    let raf = 0;
    const update = () => {
      // 用 rAF 合并 resize 高频触发
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setSize((prev) => {
          const next = compute(window.innerWidth, window.innerHeight);
          // 数值未变化时不触发重渲染（避免 remount 循环）
          return prev.pageWidth === next.pageWidth &&
            prev.pageHeight === next.pageHeight &&
            prev.usePortrait === next.usePortrait
            ? prev
            : next;
        });
      });
    };

    // window resize（含全屏切换、设备旋转）
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    // ResizeObserver 监听根元素，覆盖窗口管理器分屏等场景
    const observer = new ResizeObserver(update);
    observer.observe(document.documentElement);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      observer.disconnect();
    };
  }, []);

  return size;
}
