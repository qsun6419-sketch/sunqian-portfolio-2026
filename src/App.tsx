import { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';
import { bookPages, totalPages, restorePageOnReload } from './data/pages';
import { loadStoredPage, preloadImage, clampPage } from './utils/portfolioLoader';
import { useResponsiveBookSize } from './hooks/useResponsiveBookSize';
import { useImagePreload } from './hooks/useImagePreload';
import { useKeyboardNavigation } from './hooks/useKeyboardNavigation';
import PortfolioBook, { type FlipBookHandle } from './components/PortfolioBook';
import BookControls from './components/BookControls';
import ThumbnailDrawer from './components/ThumbnailDrawer';
import HeaderInfo from './components/HeaderInfo';
import LoadingScreen from './components/LoadingScreen';

/** 翻页动画时长（ms） */
const FLIPPING_TIME = 800;
const ZOOM_STEP = 0.2;
const ZOOM_MAX = 2;

function App() {
  const { pageWidth, pageHeight, usePortrait } = useResponsiveBookSize();

  // 当前页（0 基）。初始值与 PortfolioBook 的 startPage 保持一致。
  const [currentPage, setCurrentPage] = useState(() =>
    restorePageOnReload ? loadStoredPage(totalPages) : 0
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [ready, setReady] = useState(false);

  const flipApiRef = useRef<FlipBookHandle | null>(null);

  // 系统「减弱动态效果」偏好
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // 首屏：优先加载封面（与初始页），就绪后即显示书本
  useEffect(() => {
    const initial = restorePageOnReload ? loadStoredPage(totalPages) : 0;
    const first = bookPages[clampPage(initial, totalPages)] ?? bookPages[0];
    Promise.all([preloadImage(bookPages[0].src), preloadImage(first.src)]).then(() =>
      setReady(true)
    );
  }, []);

  // 预加载当前页附近的图片
  useImagePreload(bookPages, currentPage);

  const handlePageChange = useCallback((page: number) => setCurrentPage(page), []);

  const goPrev = useCallback(() => flipApiRef.current?.prev(), []);
  const goNext = useCallback(() => flipApiRef.current?.next(), []);
  const goToCover = useCallback(() => flipApiRef.current?.goToCover(), []);
  const goTo = useCallback((i: number) => flipApiRef.current?.goTo(i), []);

  // 键盘 ← / → / Home（抽屉打开时暂停翻页快捷键）
  useKeyboardNavigation({ onPrev: goPrev, onNext: goNext, onHome: goToCover, enabled: !drawerOpen });

  // 全屏
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement.requestFullscreen();
    }
  }, []);
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // 缩放（以书本中心为基准，纯视觉 transform，不影响翻页逻辑）
  const zoomIn = useCallback(() => setZoom((z) => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2))), []);
  const zoomOut = useCallback(() => setZoom((z) => Math.max(1, +(z - ZOOM_STEP).toFixed(2))), []);
  const zoomReset = useCallback(() => setZoom(1), []);

  return (
    <div className={`app${ready ? ' is-ready' : ''}`}>
      <HeaderInfo isFullscreen={isFullscreen} onToggleFullscreen={toggleFullscreen} />

      <main className="book-stage" aria-label="作品集翻页书">
        <div className="book-zoom" style={{ transform: `scale(${zoom})` }}>
          <PortfolioBook
            pageWidth={pageWidth}
            pageHeight={pageHeight}
            usePortrait={usePortrait}
            flippingTime={reducedMotion ? 0 : FLIPPING_TIME}
            onPageChange={handlePageChange}
            apiRef={flipApiRef}
            currentPage={currentPage}
          />
        </div>
      </main>

      <BookControls
        currentPage={currentPage}
        usePortrait={usePortrait}
        zoom={zoom}
        isFullscreen={isFullscreen}
        onPrev={goPrev}
        onNext={goNext}
        onGoToCover={goToCover}
        onOpenDrawer={() => setDrawerOpen(true)}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onZoomReset={zoomReset}
        onToggleFullscreen={toggleFullscreen}
      />

      <ThumbnailDrawer
        open={drawerOpen}
        currentPage={currentPage}
        usePortrait={usePortrait}
        onSelect={goTo}
        onClose={() => setDrawerOpen(false)}
      />

      <LoadingScreen ready={ready} />
    </div>
  );
}

export default App;
