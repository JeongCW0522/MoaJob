'use client';

import { useEffect } from 'react';

// scroll-reveal 클래스가 붙은 요소를 화면에 들어올 때 한 번 떠오르게 한다. 스크립트가 없거나 동작 줄이기를 켜면 처음부터 보인다.
export const ScrollRevealContainer = () => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          target.setAttribute('data-reveal', 'shown');
          observer.unobserve(target);
        }),
      { rootMargin: '0px 0px -15% 0px' },
    );

    document.querySelectorAll('.scroll-reveal').forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.setAttribute('data-reveal', 'hidden');
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return null;
};
