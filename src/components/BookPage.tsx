import { forwardRef, useState } from 'react';
import type { BookPageData } from '../data/pages';

interface BookPageProps {
  page: BookPageData;
  /** 封面/封底使用硬皮密度（翻动时作为刚性封面） */
  hard: boolean;
  /** 距离当前页较近（±3）时立即加载，其余懒加载 */
  eager: boolean;
}

/**
 * 单个书页。
 * 注意：StPageFlip 通过 DOM 节点的 data-density 属性识别硬皮/软页，
 * react-pageflip 会把本组件根节点的 ref 收走，因此根节点必须 forwardRef。
 */
const BookPage = forwardRef<HTMLDivElement, BookPageProps>(function BookPage(
  { page, hard, eager },
  ref
) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="book-page" ref={ref} data-density={hard ? 'hard' : 'soft'}>
      <div className={`book-page-inner${loaded ? ' is-loaded' : ''}`}>
        {failed ? (
          <div className="book-page-error">
            <span>第 {page.index} 页加载失败</span>
            <button
              type="button"
              aria-label={`重新加载第 ${page.index} 页`}
              onClick={() => setFailed(false)}
            >
              重试
            </button>
          </div>
        ) : (
          <img
            src={page.src}
            alt={page.role === 'cover' ? '封面' : page.role === 'back' ? '封底' : `作品集第 ${page.index} 页`}
            draggable={false}
            loading={eager ? 'eager' : 'lazy'}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        )}
      </div>
    </div>
  );
});

export default BookPage;
