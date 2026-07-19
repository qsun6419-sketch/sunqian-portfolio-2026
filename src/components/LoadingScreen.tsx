import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  /** 初始资源是否就绪 */
  ready: boolean;
}

/**
 * 首屏加载画面：深色底 + 细字标识。
 * ready 后用 400ms 淡出并从 DOM 移除；整体首屏体验控制在轻微淡入淡出。
 */
export default function LoadingScreen({ ready }: LoadingScreenProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => setHidden(true), 450);
    return () => window.clearTimeout(timer);
  }, [ready]);

  if (hidden) return null;

  return (
    <div className={`loading-screen${ready ? ' is-leaving' : ''}`} aria-hidden={ready}>
      <div className="loading-mark">PORTFOLIO</div>
      <div className="loading-line" />
    </div>
  );
}
