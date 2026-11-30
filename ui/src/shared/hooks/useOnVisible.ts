import { useCallback, useEffect, useRef } from 'react';

export function useOnVisible(onVisible: () => void) {
  const observer = useRef<IntersectionObserver | null>(null);
  const callback = useRef(onVisible);
  useEffect(() => {
    callback.current = onVisible;
  });

  return useCallback((node: Element | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (node && typeof IntersectionObserver !== 'undefined') {
      observer.current = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callback.current();
      });
      observer.current.observe(node);
    }
  }, []);
}
