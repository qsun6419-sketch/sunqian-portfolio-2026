import { useEffect, useRef } from 'react';
import { bookPages, totalPages } from '../data/pages';

interface ThumbnailDrawerProps {
  open: boolean;
  currentPage: number;
  usePortrait: boolean;
  onSelect: (pageIndex: number) => void;
  onClose: () => void;
}

/**
 * 缩略图目录抽屉（底部横向）。
 * - 封面 + 全部内页 + 封底，按真实顺序，无任何技术空白页
 * - 当前页（双页模式下含对页）高亮
 * - 点击跳转；点击遮罩或按 Esc 关闭
 */
export default function ThumbnailDrawer({ open, currentPage, usePortrait, onSelect, onClose }: ThumbnailDrawerProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // Esc 关闭
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  // 打开时将当前页缩略图滚动到可视区
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>('[data-current="true"]');
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [open, currentPage]);

  if (!open) return null;

  // 双页模式下，对页也算「当前可见」用于高亮
  const isVisible = (i: number) => {
    if (usePortrait) return i === currentPage;
    if (currentPage === 0 || currentPage === totalPages - 1) return i === currentPage;
    return i === currentPage || i === currentPage + 1;
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="thumbnail-drawer"
        role="dialog"
        aria-label="页面目录"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-title">目录 · 共 {totalPages} 页</div>
        <div className="drawer-list" ref={listRef}>
          {bookPages.map((page, i) => (
            <button
              type="button"
              key={page.src}
              className={`drawer-item${isVisible(i) ? ' is-current' : ''}`}
              data-current={isVisible(i)}
              aria-label={`跳到第 ${page.index} 页${page.role === 'cover' ? '（封面）' : page.role === 'back' ? '（封底）' : ''}`}
              onClick={() => {
                onSelect(i);
                onClose();
              }}
            >
              <img src={page.thumbnail} alt="" loading="lazy" draggable={false} />
              <span className="drawer-item-num">{page.index}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
