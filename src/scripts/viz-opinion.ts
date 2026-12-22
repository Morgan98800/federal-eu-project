import * as d3 from 'd3';

void d3.transition;

export interface OpinionPoint {
  id: string;
  label: string;
  value: number;
  source: string;
  group: 'eb' | 'pe-ecfr';
  date: string;
  color: string;
}

export const OPINION_DATA: OpinionPoint[] = [
  { id: 'indep', label: 'UE plus indépendante (stratégique)', value: 87, source: 'Eurobaromètre PE', group: 'pe-ecfr', date: 'Automne 2026', color: '#1F5143' },
  { id: 'def', label: 'Politique de défense commune', value: 81, source: 'Eurobaromètre 105', group: 'eb', date: 'Printemps 2026', color: '#003399' },
  { id: 'euro', label: 'Soutien à l’euro', value: 72, source: 'Eurobaromètre 106', group: 'eb', date: 'Automne 2026', color: '#003399' },
  { id: 'cit', label: 'Se sentent citoyens de l’UE', value: 72, source: 'Eurobaromètre 106', group: 'eb', date: 'Automne 2026', color: '#003399' },
  { id: 'moyens', label: 'L’UE a besoin de plus de moyens', value: 71, source: 'Eurobaromètre PE', group: 'pe-ecfr', date: 'Automne 2026', color: '#1F5143' },
  { id: 'comm', label: 'Confiance dans la Commission (record 2004)', value: 53, source: 'Eurobaromètre 106', group: 'eb', date: 'Automne 2026', color: '#2E7473' },
  { id: 'ue', label: 'Confiance globale dans l’UE', value: 49, source: 'Eurobaromètre 106', group: 'eb', date: 'Automne 2026', color: '#2E7473' },
  { id: 'emprunt', label: 'Emprunt commun UE pour la défense', value: 47, source: 'ECFR (15 pays)', group: 'pe-ecfr', date: 'Mai 2026', color: '#9A5B13' },
  { id: 'usa', label: 'Voient les États-Unis comme « allié »', value: 11, source: 'ECFR (15 pays)', group: 'pe-ecfr', date: 'Mai 2026', color: '#854706' },
];

export function initOpinionChart(root: HTMLElement): void {
  const host = root.querySelector<HTMLDivElement>('[data-opinion-host]');
  const filterBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-op-filter]'));
  const viewTabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-op-tab]'));
  const chartPanel = root.querySelector<HTMLElement>('[data-op-panel="chart"]');
  const tablePanel = root.querySelector<HTMLElement>('[data-op-panel="table"]');
  const tableRows = Array.from(root.querySelectorAll<HTMLTableRowElement>('[data-op-row]'));

  if (!host) return;

  let activeFilter: 'all' | 'eb' | 'pe-ecfr' = 'all';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = prefersReducedMotion ? 0 : 180;

  function syncTable() {
    tableRows.forEach((tr) => {
      tr.hidden = !(activeFilter === 'all' || tr.dataset.group === activeFilter);
    });
  }

  function render() {
    const items = activeFilter === 'all' ? OPINION_DATA : OPINION_DATA.filter((d) => d.group === activeFilter);
    const width = Math.max(host.clientWidth || 640, 310);
    const isNarrow = width < 540;
    const margin = { top: 10, right: isNarrow ? 46 : 74, bottom: 28, left: isNarrow ? 168 : 268 };
    const rowH = 34;
    const innerH = items.length * rowH;
    const height = margin.top + innerH + margin.bottom;
    const innerW = Math.max(width - margin.left - margin.right, 90);

    d3.select(host).selectAll('svg').remove();

    const svg = d3
      .select(host)
      .append('svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('width', '100%')
      .attr('height', height)
      .attr('role', 'img')
      .attr('aria-label', 'Graphique des indicateurs d’opinion publique européenne en 2026');

    const x = d3.scaleLinear().domain([0, 100]).range([0, innerW]);
    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Repère 50 % + grille
    [0, 25, 50, 75, 100].forEach((t) => {
      g.append('line')
        .attr('x1', x(t))
        .attr('x2', x(t))
        .attr('y1', 0)
        .attr('y2', innerH)
        .attr('stroke', t === 50 ? '#B8C1B9' : '#E6E9E4')
        .attr('stroke-dasharray', t === 50 ? '4,3' : '2,3');

      g.append('text')
        .attr('x', x(t))
        .attr('y', innerH + 19)
        .attr('text-anchor', 'middle')
        .attr('fill', '#64706B')
        .attr('font-size', '10.5px')
        .text(`${t} %`);
    });

    items.forEach((item, idx) => {
      const cy = idx * rowH + rowH / 2;

      g.append('text')
        .attr('x', -12)
        .attr('y', cy + 3.5)
        .attr('text-anchor', 'end')
        .attr('fill', '#17201C')
        .attr('font-size', isNarrow ? '10.5px' : '12px')
        .attr('font-weight', 500)
        .text(isNarrow && item.label.length > 26 ? item.label.slice(0, 25) + '…' : item.label);

      // Ligne lollipop
      const line = g
        .append('line')
        .attr('x1', 0)
        .attr('y1', cy)
        .attr('y2', cy)
        .attr('stroke', item.color)
        .attr('stroke-width', 3)
        .attr('stroke-linecap', 'round')
        .attr('x2', duration > 0 ? 0 : x(item.value));

      // Point final
      const dot = g
        .append('circle')
        .attr('cy', cy)
        .attr('r', 6)
        .attr('fill', item.color)
        .attr('cx', duration > 0 ? 0 : x(item.value));

      if (duration > 0) {
        line.transition(d3.transition().duration(duration)).attr('x2', x(item.value));
        dot.transition(d3.transition().duration(duration)).attr('cx', x(item.value));
      }

      dot.append('title').text(`${item.label} : ${item.value} % (${item.source}, ${item.date})`);

      const label = g
        .append('text')
        .attr('x', duration > 0 ? 12 : x(item.value) + 12)
        .attr('y', cy + 4)
        .attr('fill', '#17201C')
        .attr('font-size', '12.5px')
        .attr('font-weight', 700)
        .text(`${item.value} %`);

      if (duration > 0) {
        label.transition(d3.transition().duration(duration)).attr('x', x(item.value) + 12);
      }
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = (btn.dataset.opFilter as 'all' | 'eb' | 'pe-ecfr') || 'all';
      if (next === activeFilter) return;
      activeFilter = next;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opFilter === activeFilter)));
      syncTable();
      render();
    });
  });

  viewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.opTab;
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
