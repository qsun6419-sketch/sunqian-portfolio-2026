import { useEffect } from 'react';

interface KeyboardNavOptions {
  onPrev: () => void;
  onNext: () => void;
  onHome: () => void;
  /** 抽屉等浮层打开时禁用翻页快捷键 */
  enabled?: boolean;
}

/**
 * 键盘导航：← 上一页 / → 下一页 / Home 回封面。
 * （Esc 关闭抽屉、退出全屏的逻辑在 App 中单独处理。）
 */
export function useKeyboardNavigation({ onPrev, onNext, onHome, enabled = true }: KeyboardNavOptions): void {
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      // 焦点在输入控件时不劫持按键
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'Home') {
        e.preventDefault();
        onHome();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onPrev, onNext, onHome, enabled]);
}
