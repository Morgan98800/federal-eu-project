import * as d3 from 'd3';

void d3.transition;

export interface SafeLoanItem {
  label: string;
  amount: number;
  note: string;
  color: string;
}

export const SAFE_LOANS: SafeLoanItem[] = [
  { label: 'Pologne', amount: 43.73, note: '1er emprunteur de l’instrument SAFE', color: '#1F5143' },
  { label: 'Roumanie', amount: 16.68, note: '2e emprunteur confirmé', color: '#2E7473' },
  { label: 'France', amount: 15.09, note: 'Dont 2,3 Md€ reçus en décembre 2026', color: '#003399' },
  { label: '16 autres États', amount: 74.5, note: 'Solde de l’enveloppe de 150 Md€ (19 pays au total)', color: '#9A5B13' },
];

export function initSafeChart(root: HTMLElement): void {
  const host = root.querySelector<HTMLDivElement>('[data-safe-host]');
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-safe-tab]'));
  const chartPanel = root.querySelector<HTMLElement>('[data-safe-panel="chart"]');
  const tablePanel = root.querySelector<HTMLElement>('[data-safe-panel="table"]');

  if (!host) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = prefersReducedMotion ? 0 : 240;

  function render() {
    const width = Math.max(host.clientWidth || 580, 300);
    const isNarrow = width < 480;
    const margin = { top: 8, right: isNarrow ? 72 : 96, bottom: 28, left: isNarrow ? 110 : 140 };
    const barH = 26;
    const gap = 12;
    const innerH = SAFE_LOANS.length * (barH + gap) - gap;
    const height = margin.top + innerH + margin.bottom;
    const innerW = Math.max(width - margin.left - margin.right, 100);

    d3.select(host).selectAll('svg').remove();

    const svg = d3
      .select(host)
      .append('svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('width', '100%')
      .attr('height', height)
      .attr('role', 'img')
      .attr('aria-label', 'Répartition indicative des 150 milliards d’euros de prêts européens SAFE entre Pologne, Roumanie, France et 16 autres États');

    const x = d3.scaleLinear().domain([0, 90]).range([0, innerW]);
    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    const ticks = [0, 25, 50, 75];
    g.selectAll('line')
      .data(ticks)
      .enter()
      .append('line')
      .attr('x1', (d) => x(d))
      .attr('x2', (d) => x(d))
      .attr('y1', 0)
      .attr('y2', innerH + 2)
      .attr('stroke', '#E4E7E2')
      .attr('stroke-dasharray', '3,3');

    g.selectAll('text.t')
      .data(ticks)
      .enter()
      .append('text')
      .attr('x', (d) => x(d))
      .attr('y', innerH + 19)
      .attr('text-anchor', 'middle')
      .attr('fill', '#64706B')
      .attr('font-size', '10.5px')
      .text((d) => `${d} Md€`);

    SAFE_LOANS.forEach((item, i) => {
      const y = i * (barH + gap);

      g.append('text')
        .attr('x', -10)
        .attr('y', y + barH / 2 + 4)
        .attr('text-anchor', 'end')
        .attr('fill', '#17201C')
        .attr('font-size', isNarrow ? '11px' : '12.5px')
        .attr('font-weight', 600)
        .text(item.label);

      g.append('rect')
        .attr('x', 0)
        .attr('y', y)
        .attr('width', innerW)
        .attr('height', barH)
        .attr('rx', 5)
        .attr('fill', '#F2F2EC');

      const targetW = Math.max(x(item.amount), 4);
      const rect = g
        .append('rect')
        .attr('x', 0)
        .attr('y', y)
        .attr('height', barH)
        .attr('rx', 5)
        .attr('fill', item.color)
        .attr('width', duration > 0 ? 0 : targetW);

      if (duration > 0) {
        rect.transition(d3.transition().duration(duration)).attr('width', targetW);
      }

      rect.append('title').text(`${item.label} : ${item.amount.toFixed(2).replace('.', ',')} Md€ — ${item.note}`);

      g.append('text')
        .attr('x', targetW + 8)
        .attr('y', y + barH / 2 + 4)
        .attr('fill', '#17201C')
        .attr('font-size', '12px')
        .attr('font-weight', 700)
        .text(`${item.amount.toFixed(2).replace('.', ',')} Md€`);
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.safeTab;
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      if (chartPanel) chartPanel.hidden = target !== 'chart';
      if (tablePanel) tablePanel.hidden = target !== 'table';
      if (target === 'chart') render();
    });
  });

  const ro = new ResizeObserver(() => {
    if (!chartPanel?.hidden) render();
  });
  ro.observe(host);
  render();
}
