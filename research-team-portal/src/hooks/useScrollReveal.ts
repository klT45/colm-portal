import { useEffect } from 'react';

const setupScrollReveal = () => {
  const root = document.getElementById('app-main');
  if (!root) {
    return () => {};
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const registered = new Set<HTMLElement>();
  let observer: IntersectionObserver | null = null;

  const register = (element: Element | null, index = 0, grouped = false) => {
    if (!(element instanceof HTMLElement) || registered.has(element)) {
      return;
    }

    if (element.closest('[data-scroll-ignore="true"]')) {
      return;
    }

    if (grouped && element.dataset.scrollStage == null) {
      element.dataset.scrollStage = String(Math.min(index, 7));
    }

    element.classList.add('scroll-reveal');
    registered.add(element);

    if (prefersReducedMotion) {
      element.classList.add('is-visible');
      return;
    }

    observer?.observe(element);
  };

  const scan = (scope: ParentNode) => {
    if (scope instanceof Element && scope.matches('section')) {
      register(scope);
    }

    if (scope instanceof Element && scope.matches('[class~="grid"], [class*="space-y-"], [class*="divide-y"]')) {
      Array.from(scope.children).forEach((child, index) => register(child, index, true));
    }

    if ('querySelectorAll' in scope) {
      scope.querySelectorAll('section').forEach((section) => register(section));

      scope.querySelectorAll('[class~="grid"], [class*="space-y-"], [class*="divide-y"]').forEach((group) => {
        Array.from(group.children).forEach((child, index) => register(child, index, true));
      });
    }
  };

  if (!prefersReducedMotion) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer?.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -12% 0px',
        threshold: 0.16,
      }
    );
  }

  scan(root);

  const mutationObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) {
          scan(node);
        }
      });
    });
  });

  mutationObserver.observe(root, { childList: true, subtree: true });

  return () => {
    mutationObserver.disconnect();
    observer?.disconnect();
    registered.forEach((element) => {
      element.classList.remove('scroll-reveal', 'is-visible');
      delete element.dataset.scrollStage;
    });
  };
};

export function useScrollReveal(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let cleanup = () => {};
    const rafId = window.requestAnimationFrame(() => {
      cleanup = setupScrollReveal();
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      cleanup();
    };
  }, [enabled]);
}
