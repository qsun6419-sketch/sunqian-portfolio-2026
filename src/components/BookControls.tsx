import { totalPages } from '../data/pages';
import { siteConfig } from '../config';

interface BookControlsProps {
  currentPage: number;
  usePortrait: boolean;
  zoom: number;
  isFullscreen: boolean;
  onPrev: () => void;
  onNext: () => void;
  onGoToCover: () => void;
  onOpenDrawer: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onToggleFullscreen: () => void;
}

/** 统一的线性 SVG 图标（描边 1.5，无 emoji） */
const icons = {
  prev: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  ),
  next: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 5l7 7-7 7" />
    </svg>
  ),
  cover: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" />
    </svg>
  ),
  grid: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <rect x="4" y="4" width="7" height="7" rx="1" />
      <rect x="13" y="4" width="7" height="7" rx="1" />
      <rect x="4" y="13" width="7" height="7" rx="1" />
      <rect x="13" y="13" width="7" height="7" rx="1" />
    </svg>
  ),
  zoomIn: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M11 8v6M8 11h6M16.5 16.5L21 21" />
    </svg>
  ),
  zoomOut: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M8 11h6M16.5 16.5L21 21" />
    </svg>
  ),
  zoomReset: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  ),
  fullscreen: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </svg>
  ),
  fullscreenExit: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    </svg>
  ),
  download: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4v11M7 10l5 5 5-5M4 20h16" />
    </svg>
  ),
};

/** 页码展示：双页模式显示跨页区间（如 2–3 / 42），封面/封底与单页模式显示单页 */
function pageLabel(currentPage: number, usePortrait: boolean): string {
  const last = totalPages - 1;
  if (usePortrait || currentPage === 0 || currentPage === last) {
    return `${currentPage + 1} / ${totalPages}`;
  }
  return `${currentPage + 1}–${Math.min(currentPage + 2, totalPages)} / ${totalPages}`;
}

/** 底部控制栏 */
export default function BookControls({
  currentPage,
  usePortrait,
  zoom,
  isFullscreen,
  onPrev,
  onNext,
  onGoToCover,
  onOpenDrawer,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  onToggleFullscreen,
}: BookControlsProps) {
  const atCover = currentPage === 0;
  const atBack = currentPage === totalPages - 1;

  return (
    <nav className="book-controls" aria-label="翻页控制栏">
      <div className="controls-group">
        <button type="button" className="icon-button" aria-label="返回封面" onClick={onGoToCover} disabled={atCover}>
          {icons.cover}
        </button>
        <button type="button" className="icon-button" aria-label="上一页" onClick={onPrev} disabled={atCover}>
          {icons.prev}
        </button>
        <span className="page-indicator" aria-live="polite">
          {pageLabel(currentPage, usePortrait)}
        </span>
        <button type="button" className="icon-button" aria-label="下一页" onClick={onNext} disabled={atBack}>
          {icons.next}
        </button>
      </div>

      <div className="controls-group">
        <button type="button" className="icon-button" aria-label="页面目录" onClick={onOpenDrawer}>
          {icons.grid}
        </button>
        <span className="controls-divider" aria-hidden="true" />
        <button type="button" className="icon-button" aria-label="缩小" onClick={onZoomOut} disabled={zoom <= 1}>
          {icons.zoomOut}
        </button>
        <span className="zoom-indicator">{Math.round(zoom * 100)}%</span>
        <button type="button" className="icon-button" aria-label="放大" onClick={onZoomIn} disabled={zoom >= 2}>
          {icons.zoomIn}
        </button>
        <button type="button" className="icon-button" aria-label="恢复默认缩放" onClick={onZoomReset} disabled={zoom === 1}>
          {icons.zoomReset}
        </button>
        <span className="controls-divider" aria-hidden="true" />
        <button
          type="button"
          className="icon-button"
          aria-label={isFullscreen ? '退出全屏' : '进入全屏'}
          onClick={onToggleFullscreen}
        >
          {isFullscreen ? icons.fullscreenExit : icons.fullscreen}
        </button>
        <a
          className="icon-button"
          aria-label="下载原始 PDF"
          href="/source/portfolio.pdf"
          download={siteConfig.pdfFileName}
        >
          {icons.download}
        </a>
      </div>
    </nav>
  );
}
