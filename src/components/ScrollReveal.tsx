'use client';

import { useEffect } from 'react';

export function ScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-reveal-active', 'true');

    if (typeof IntersectionObserver === 'undefined') {
      root.classList.remove('reveal-ready');
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      document
        .querySelectorAll<HTMLElement>('[data-reveal]')
        .forEach((el) => el.setAttribute('data-revealed', ''));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', '');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' }
    );

    const seen = new WeakSet<Element>();

    function observeWithin(scope: ParentNode) {
      scope.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        if (seen.has(el) || el.hasAttribute('data-revealed')) return;
        seen.add(el);
        observer.observe(el);
      });
    }

    observeWithin(document);

    const mutation = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          const el = node as Element;
          if (el.matches('[data-reveal]') && !el.hasAttribute('data-revealed')) {
            if (!seen.has(el)) {
              seen.add(el);
              observer.observe(el);
            }
          }
          observeWithin(el);
        });
      }
    });

    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutation.disconnect();
    };
  }, []);

  return null;
}
