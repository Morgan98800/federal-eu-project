function formatNumberFr(val: number, decimals: number): string {
  return val.toFixed(decimals).replace('.', ',');
}

export function initEditorialMotion(): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('reading-progress');

  // Fallback JS léger si CSS scroll-driven animation-timeline n'est pas supporté
  if (progressBar && !reduced && !CSS.supports('animation-timeline: scroll()')) {
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  if (reduced || typeof IntersectionObserver === 'undefined') return;

  // Compteurs éditoriaux légers (0 dépendance)
  const counters = Array.from(document.querySelectorAll<HTMLElement>('[data-motion-count]'));
  if (counters.length > 0) {
    const countObserver = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          obs.unobserve(el);
          const target = Number(el.dataset.motionCount);
          const decimals = Number(el.dataset.motionDecimals ?? '0');
          const suffix = el.dataset.motionSuffix ?? '';
          if (!Number.isFinite(target)) continue;

          const start = performance.now();
          const duration = 680;
          const step = (now: number) => {
            const t = Math.min((now - start) / duration, 1);
            // Ease-out quintique
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = `${formatNumberFr(target * eased, decimals)}${suffix}`;
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { rootMargin: '0px 0px -30px 0px' }
    );
    counters.forEach((el) => countObserver.observe(el));
  }

  // Révélations sobres au scroll
  const reveals = Array.from(document.querySelectorAll<HTMLElement>('[data-motion-reveal]'));
  if (reveals.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
          obs.unobserve(el);
        }
      },
      { rootMargin: '0px 0px -36px 0px' }
    );
    reveals.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 320ms cubic-bezier(0.23, 1, 0.32, 1), transform 320ms cubic-bezier(0.23, 1, 0.32, 1)';
      revealObserver.observe(el);
    });
  }
}
