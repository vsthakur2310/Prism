import { useEffect, useRef, useState, useCallback } from 'react';
import { requestSlot, releaseSlot, waitForSlot } from '@/lib/iframeBudget';

/**
 * Combines IntersectionObserver visibility with a global iframe budget.
 * Returns [ref, shouldMount, onIframeLoad] — only `shouldMount` when
 * the element is in the viewport AND a slot is available (max 6 globally).
 */
export function useShaderSlot<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [shouldMount, setShouldMount] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const hasSlot = useRef(false);
  const isVisible = useRef(false);
  const cancelWait = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const tryAcquire = () => {
      if (!isVisible.current || hasSlot.current) return;
      if (requestSlot()) {
        hasSlot.current = true;
        setShouldMount(true);
      } else {
        cancelWait.current = waitForSlot(() => {
          if (isVisible.current) {
            hasSlot.current = true;
            setShouldMount(true);
          } else {
            releaseSlot();
          }
        });
      }
    };

    const release = () => {
      if (cancelWait.current) {
        cancelWait.current();
        cancelWait.current = null;
      }
      if (hasSlot.current) {
        hasSlot.current = false;
        setShouldMount(false);
        setLoaded(false);
        releaseSlot();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          tryAcquire();
        } else {
          release();
        }
      },
      { rootMargin: '200px 0px', threshold: 0 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      release();
    };
  }, []);

  const onLoad = useCallback(() => setLoaded(true), []);

  return { ref, shouldMount, loaded, onLoad } as const;
}
