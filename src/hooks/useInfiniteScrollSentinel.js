import { useEffect, useRef } from 'react';

// Attaches an IntersectionObserver to a sentinel element; calls onIntersect
// when it scrolls into view. The observer is disconnected on unmount and
// whenever the callback identity changes, which is what actually prevents
// the "stale closure + leaked observer" class of memory leak in long lists.
export function useInfiniteScrollSentinel(onIntersect, { enabled = true } = {}) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    if (!enabled || !sentinelRef.current) return;
    const node = sentinelRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) onIntersect();
      },
      { rootMargin: '600px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [onIntersect, enabled]);

  return sentinelRef;
}
