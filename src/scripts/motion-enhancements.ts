import { animate, inView, scroll, stagger } from 'motion';

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

function formatNumberFr(val: number, decimals: number): string {
  return val.toFixed(decimals).replace('.', ',');
}

export function initAtlasMotion(): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1) Barre de progression de lecture (2px sous le header sticky)
  const progressBar = document.getElementById('reading-progress');
  if (progressBar && !reduced) {
    scroll(animate(progressBar, { transform: ['scaleX(0)', 'scaleX(1)'] }, { ease: 'linear' }));
  }

  if (reduced) return;

  // 2) Compteurs chiffrés animés au premier passage dans le viewport
  document.querySelectorAll<HTMLElement>('[data-motion-count]').forEach((el) => {
    const target = Number(el.dataset.motionCount);
    const decimals = Number(el.dataset.motionDecimals ?? '0');
    const suffix = el.dataset.motionSuffix ?? '';
    if (!Number.isFinite(target)) return;

    inView(
      el,
      () => {
        animate(0, target, {
          duration: 0.78,
          ease: EASE_OUT,
          onUpdate: (latest) => {
            el.textContent = `${formatNumberFr(latest, decimals)}${suffix}`;
          },
        });
      },
      { margin: '0px 0px -40px 0px' }
    );
  });

  // 3) Révélations sobres de blocs isolés (transform + opacity uniquement)
  document.querySelectorAll<HTMLElement>('[data-motion-reveal]').forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';

    inView(
      el,
      () => {
        animate(
          el,
          { opacity: [0, 1], transform: ['translateY(10px)', 'translateY(0px)'] },
          { duration: 0.38, ease: EASE_OUT }
        );
      },
      { margin: '0px 0px -48px 0px' }
    );
  });

  // 4) Groupes avec léger stagger (30–55 ms entre éléments)
  document.querySelectorAll<HTMLElement>('[data-motion-stagger]').forEach((container) => {
    const children = Array.from(container.children) as HTMLElement[];
    if (children.length === 0) return;

    children.forEach((child) => {
      child.style.opacity = '0';
      child.style.transform = 'translateY(8px)';
    });

    inView(
      container,
      () => {
        animate(
          children,
          { opacity: [0, 1], transform: ['translateY(8px)', 'translateY(0px)'] },
          { duration: 0.34, delay: stagger(0.05), ease: EASE_OUT }
        );
      },
      { margin: '0px 0px -40px 0px' }
    );
  });
}

export function animateHeroBars(container: HTMLElement): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bars = Array.from(container.querySelectorAll<HTMLElement>('[data-motion-bar]'));
  if (bars.length === 0 || reduced) return;

  animate(
    bars,
    { transform: ['scaleX(0)', 'scaleX(1)'] },
    { duration: 0.42, delay: stagger(0.06), ease: EASE_OUT }
  );
}

export function animateHeroStatusSwap(container: HTMLElement): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const badges = Array.from(container.querySelectorAll<HTMLElement>('[data-mini-status]'));
  if (badges.length === 0 || reduced) return;

  animate(
    badges,
    { opacity: [0.35, 1], transform: ['translateY(4px)', 'translateY(0px)'] },
    { duration: 0.22, delay: stagger(0.03), ease: EASE_OUT }
  );
}
