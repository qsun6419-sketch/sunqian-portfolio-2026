import { siteConfig } from '../config';

interface HeaderInfoProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

/** 顶部信息区：左上作者标识，右上作品集名称 + 全屏按钮 */
export default function HeaderInfo({ isFullscreen, onToggleFullscreen }: HeaderInfoProps) {
  return (
    <header className="site-header">
      <div className="site-header-left">
        <span>PORTFOLIO</span>
        <span className="site-header-sep">/</span>
        <span>{siteConfig.ownerName}</span>
        <span className="site-header-sep">/</span>
        <span>{siteConfig.year}</span>
      </div>
      <div className="site-header-right">
        <span className="site-header-title">{siteConfig.title}</span>
        <button
          type="button"
          className="icon-button"
          aria-label={isFullscreen ? '退出全屏' : '进入全屏'}
          onClick={onToggleFullscreen}
        >
          {isFullscreen ? (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
