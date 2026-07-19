import { useCallback, useEffect, useMemo, useRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { bookPages, totalPages } from '../data/pages';
import { storePage, clampPage } from '../utils/portfolioLoader';
import BookPage from './BookPage';

/** 对外暴露的翻书控制 API */
export interface FlipBookHandle {
  next: () => void;
  prev: () => void;
  goTo: (pageIndex: number) => void;
  goToCover: () => void;
}

interface PortfolioBookProps {
  pageWidth: number;
  pageHeight: number;
  usePortrait: boolean;
  /** 翻页动画时长（ms），prefers-reduced-motion 时传 0 */
  flippingTime: number;
  /** 当前页变化回调（0 基） */
  onPageChange: (pageIndex: number) => void;
  /** 向父组件注册控制 API */
  apiRef: React.MutableRefObject<FlipBookHandle | null>;
  /** 当前页（父组件持有，用于封面/封底居中补偿） */
  currentPage: number;
}

/**
 * 翻页书本体（react-pageflip / StPageFlip 封装）。
 *
 * 关键点：
 * 1. width / height 是「单张横向 A4 页」尺寸，不是双页宽度。
 * 2. StPageFlip 的设置（尺寸、单双页模式）只在构造时生效，
 *    因此尺寸或模式变化时通过 key 重新挂载，并用 startPage 恢复当前页。
 * 3. 双页模式下封面（第 0 页）会贴右半侧、封底贴左半侧，
 *    通过容器 translateX 补偿实现视觉居中，过渡平滑。
 * 4. 不使用任何技术空白页：showCover 让封面/封底天然单独成页。
 */
export default function PortfolioBook({
  pageWidth,
  pageHeight,
  usePortrait,
  flippingTime,
  onPageChange,
  apiRef,
  currentPage,
}: PortfolioBookProps) {
  const flipRef = useRef<{ pageFlip: () => any } | null>(null);

  // startPage 直接使用父组件持有的当前页：
  // 首次挂载时 currentPage 已按 restorePageOnReload 配置从 localStorage 恢复；
  // 窗口尺寸变化触发 remount 时也能恢复到翻到的最新页，而不是跳回初始页。
  const startPage = currentPage;

  // 注册对外控制 API
  useEffect(() => {
    apiRef.current = {
      next: () => flipRef.current?.pageFlip()?.flipNext(),
      prev: () => flipRef.current?.pageFlip()?.flipPrev(),
      goTo: (i: number) => flipRef.current?.pageFlip()?.flip(clampPage(i, totalPages)),
      goToCover: () => flipRef.current?.pageFlip()?.flip(0),
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef]);

  const handleFlip = useCallback(
    (e: { data: number }) => {
      const page = clampPage(e.data, totalPages);
      storePage(page);
      onPageChange(page);
    },
    [onPageChange]
  );

  // 封面/封底视觉居中补偿：
  // 双页模式下第 0 页显示在右半侧 → 容器左移半个页宽；
  // 最后一页显示在左半侧 → 容器右移半个页宽；内页跨页不偏移。
  const shiftX = usePortrait
    ? 0
    : currentPage === 0
      ? -pageWidth / 2
      : currentPage === totalPages - 1
        ? pageWidth / 2
        : 0;

  const showSpine = !usePortrait && currentPage !== 0 && currentPage !== totalPages - 1;

  // 子页面数组记忆化：保持 props.children 引用稳定，
  // 避免 react-pageflip 在每次翻页重渲染时重复执行 updateFromHtml。
  // （当前页附近图片的提前加载由 useImagePreload hook 负责，
  //   这里仅前 6 页立即加载，其余浏览器懒加载。）
  const pageElements = useMemo(
    () =>
      bookPages.map((page, i) => (
        <BookPage key={page.src} page={page} hard={page.role !== 'inner'} eager={i < 6} />
      )),
    []
  );

  return (
    <div
      className="book-shift"
      style={{ transform: `translateX(${shiftX}px)` }}
    >
      <div
        className="book-frame"
        style={{ width: usePortrait ? pageWidth : pageWidth * 2, height: pageHeight }}
      >
        <HTMLFlipBook
          // 尺寸/模式变化时 remount（StPageFlip 设置不可热更新），startPage 负责恢复页码
          key={`${usePortrait ? 'p' : 'l'}-${pageWidth}x${pageHeight}`}
          ref={flipRef as any}
          className="portfolio-flipbook"
          style={{}}
          width={pageWidth}
          height={pageHeight}
          size="fixed"
          minWidth={280}
          maxWidth={pageWidth}
          minHeight={200}
          maxHeight={pageHeight}
          showCover
          usePortrait={usePortrait}
          flippingTime={flippingTime}
          drawShadow
          maxShadowOpacity={0.35}
          autoSize={false}
          useMouseEvents
          clickEventForward
          mobileScrollSupport
          swipeDistance={30}
          showPageCorners
          disableFlipByClick={false}
          startPage={startPage}
          startZIndex={0}
          onFlip={handleFlip}
        >
          {pageElements}
        </HTMLFlipBook>

        {/* 中央书脊：极细暗线 + 轻微内阴影（仅双页内页状态显示） */}
        {showSpine && <div className="book-spine" aria-hidden="true" />}

        {/* 点击翻页热区：贴左右外缘，避开上下角落（保留角落拖拽翻页） */}
        <button
          type="button"
          className="book-click-zone book-click-zone--left"
          aria-label="上一页"
          onClick={() => apiRef.current?.prev()}
          style={{ display: currentPage === 0 ? 'none' : undefined }}
        />
        <button
          type="button"
          className="book-click-zone book-click-zone--right"
          aria-label="下一页"
          onClick={() => apiRef.current?.next()}
          style={{ display: currentPage === totalPages - 1 ? 'none' : undefined }}
        />
      </div>
    </div>
  );
}
