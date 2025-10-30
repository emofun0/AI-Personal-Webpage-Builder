import { useState, useEffect, useRef, RefObject } from 'react';

const useAnimateOnScroll = (ref: RefObject<HTMLElement>): boolean => {
  const [isVisible, setIsVisible] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        // Set visibility based on whether the element is intersecting
        setIsVisible(entry.isIntersecting);
      },
      {
        root: null, // relative to document viewport
        rootMargin: '0px',
        threshold: 0.1, // 10% of the item must be visible
      }
    );

    const { current } = ref;
    if (current && observerRef.current) {
      observerRef.current.observe(current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [ref]);

  return isVisible;
};

export default useAnimateOnScroll;