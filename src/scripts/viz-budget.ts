import * as d3 from 'd3';
import { BUDGET_DATA } from '../data/budgets';

// Garantit que d3-transition n'est pas tree-shaké par Vite/Rollup
void d3.transition;

export function initBudgetChart(root: HTMLElement): void {
  const host = root.querySelector<HTMLDivElement>('[data-budget-host]');
  const scaleButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-scale-btn]'));
  const viewTabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-budget-view-tab]'));
  const chartPanel = root.querySelector<HTMLElement>('[data-budget-view-panel="chart"]');
  const tablePanel = root.querySelector<HTMLElement>('[data-budget-view-panel="table"]');
  const liveRegion = root.querySelector<HTMLElement>('[data-budget-status]');
  const captionNote = root.querySelector<HTMLElement>('[data-scale-note]');

  if (!host) return;

  let scaleMode: 'all' | 'eu' = 'all';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = prefersReducedMotion ? 0 : 260;

  function render() {
    const items = scaleMode === 'all' ? BUDGET_DATA : BUDGET_DATA.filter((d) => d.group === 'eu');
    const maxVal = scaleMode === 'all' ? 25 : 1.5;

    const width = Math.max(host.clientWidth || 640, 320);
    const isNarrow = width < 540;
    const margin = {
      top: 12,
      right: isNarrow ? 64 : 148,
      bottom: 34,
      left: isNarrow ? 128 : 215,
    };
    const barH = 30;
    const rowGap = 15;
    const innerH = items.length * (barH + rowGap) - rowGap;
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
      .attr(
        'aria-label',
        scaleMode === 'all'
          ? 'Comparaison des budgets européens en pourcentage du RNB avec la Confédération suisse et les États-Unis fédéraux en pourcentage du PIB'
          : 'Comparaison détaillée du budget européen 2021-2027 et des propositions 2028-2034 en pourcentage du RNB'
      );

    const x = d3.scaleLinear().domain([0, maxVal]).range([0, innerW]);
    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    const ticks = x.ticks(scaleMode === 'all' ? 5 : 5);
    g.selectAll('line.grid')
      .data(ticks)
      .enter()
      .append('line')
      .attr('x1', (d) => x(d))
      .attr('x2', (d) => x(d))
      .attr('y1', 0)
      .attr('y2', innerH + 4)
      .attr('stroke', '#E4E7E2')
      .attr('stroke-dasharray', '3,3');

    g.selectAll('text.tick')
      .data(ticks)
      .enter()
      .append('text')
      .attr('x', (d) => x(d))
      .attr('y', innerH + 22)
      .attr('text-anchor', 'middle')
      .attr('fill', '#64706B')
      .attr('font-size', '11px')
      .text((d) => `${d.toString().replace('.', ',')} %`);

    items.forEach((item, idx) => {
      const y = idx * (barH + rowGap);

      g.append('text')
        .attr('x', -12)
        .attr('y', y + barH / 2 - 2)
        .attr('text-anchor', 'end')
        .attr('fill', '#17201C')
        .attr('font-size', isNarrow ? '11px' : '12.5px')
        .attr('font-weight', 600)
        .text(item.shortLabel);

      g.append('text')
        .attr('x', -12)
        .attr('y', y + barH / 2 + 11)
        .attr('text-anchor', 'end')
        .attr('fill', '#64706B')
        .attr('font-size', '10px')
        .text(`${item.year} · % ${item.unit}`);

      g.append('rect')
        .attr('x', 0)
        .attr('y', y)
        .attr('width', innerW)
        .attr('height', barH)
        .attr('rx', 6)
        .attr('fill', '#F2F2EC');

      const targetW = Math.max(x(item.percent), 4);
      const bar = g
        .append('rect')
        .attr('x', 0)
        .attr('y', y)
        .attr('height', barH)
        .attr('rx', 6)
        .attr('fill', item.color)
        .attr('width', duration > 0 ? 0 : targetW);

      if (duration > 0) {
        bar.transition(d3.transition().duration(duration)).attr('width', targetW);
      }

      bar
        .append('title')
        .text(`${item.label} : ${item.percent.toString().replace('.', ',')} % du ${item.unit}. ${item.amountNote}. Source : ${item.source}`);

      const valText = `${item.percent.toFixed(2).replace(/\.?0+$/, '').replace('.', ',')} %`;
      let annotation = '';
      if (!isNarrow) {
        if (item.id === 'suisse-2024') annotation = ' (≈ 9× l’UE)';
        else if (item.id === 'usa-2025') annotation = ' (≈ 20× l’UE)';
        else if (item.id === 'eu-com-total' && scaleMode === 'eu') annotation = ' (dont 0,11 % NGEU)';
      }

      g.append('text')
        .attr('x', targetW + 8)
        .attr('y', y + barH / 2 + 4)
        .attr('fill', '#17201C')
        .attr('font-size', '12.5px')
        .attr('font-weight', 700)
        .text(valText)
        .append('tspan')
        .attr('fill', '#64706B')
        .attr('font-weight', 400)
        .attr('font-size', '11px')
        .text(annotation);
    });

    if (captionNote) {
      captionNote.textContent =
        scaleMode === 'all'
          ? 'Échelle 0 à 25 % : budgets fédéraux nationaux (% PIB) face au budget européen (% RNB).'
          : 'Échelle zoomée 0 à 1,5 % du RNB : détail du cadre 2021–2027 et des propositions 2028–2034.';
    }

    if (liveRegion) {
      liveRegion.textContent =
        scaleMode === 'all'
          ? 'Échelle comparative complète affichée (UE, Suisse, États-Unis).'
          : 'Échelle zoomée sur les budgets européens affichée (2021–2027 et propositions 2028–2034).';
    }
  }

  scaleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.scaleBtn === 'eu' ? 'eu' : 'all';
      if (next === scaleMode) return;
      scaleMode = next;
      scaleButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.scaleBtn === scaleMode));
      });
      render();
    });
  });

  viewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.budgetViewTab;
      viewTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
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
