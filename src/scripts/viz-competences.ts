import * as d3 from 'd3';
import { COMPETENCES_DATA, LEVELS, type CompetenceRow, type TerritoryLevel } from '../data/competences';

// Garantit que d3-transition n'est pas tree-shaké par Vite/Rollup
void d3.transition;

const LEVEL_COLORS_ACTUEL: Record<TerritoryLevel, string> = {
  commune: '#5B7A69',
  region: '#2E7473',
  etat: '#9A5B13',
  europe: '#003399',
};

const LEVEL_COLORS_FEDERAL: Record<TerritoryLevel, string> = {
  commune: '#5B7A69',
  region: '#2E7473',
  etat: '#9A5B13',
  europe: '#1F5143',
};

export function initCompetencesMatrix(root: HTMLElement): void {
  const chartHost = root.querySelector<HTMLDivElement>('[data-viz-host]');
  const detailTitle = root.querySelector<HTMLElement>('[data-detail-title]');
  const detailArticle = root.querySelector<HTMLElement>('[data-detail-article]');
  const detailVoteNow = root.querySelector<HTMLElement>('[data-detail-vote-now]');
  const detailVoteFed = root.querySelector<HTMLElement>('[data-detail-vote-fed]');
  const detailBody = root.querySelector<HTMLElement>('[data-detail-body]');
  const detailSource = root.querySelector<HTMLElement>('[data-detail-source]');
  const detailBadge = root.querySelector<HTMLElement>('[data-detail-badge]');
  const modeButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mode-btn]'));
  const viewTabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-view-tab]'));
  const viewChartPanel = root.querySelector<HTMLElement>('[data-view-panel="chart"]');
  const viewTablePanel = root.querySelector<HTMLElement>('[data-view-panel="table"]');
  const changeToggle = root.querySelector<HTMLInputElement>('[data-only-changes]');
  const liveRegion = root.querySelector<HTMLElement>('[data-viz-status]');
  const legendEuropeDot = root.querySelector<HTMLElement>('[data-legend-europe-dot]');
  const legendEuropeText = root.querySelector<HTMLElement>('[data-legend-europe-text]');

  if (!chartHost) return;

  let mode: 'actuel' | 'federal' = 'actuel';
  let onlyChanges = false;
  let selectedId: string = COMPETENCES_DATA[10]?.id ?? COMPETENCES_DATA[0].id; // Défense par défaut

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = prefersReducedMotion ? 0 : 220;

  function renderDetail(row: CompetenceRow) {
    if (detailTitle) detailTitle.textContent = row.domaine;
    if (detailArticle) detailArticle.textContent = `${row.article} · ${row.categorie}`;
    if (detailVoteNow) detailVoteNow.textContent = row.voteActuel;
    if (detailVoteFed) detailVoteFed.textContent = row.voteFederal;
    if (detailBody) {
      detailBody.textContent = mode === 'actuel' ? row.resumeActuel : row.resumeFederal;
    }
    if (detailSource) detailSource.textContent = `Source : ${row.source}`;
    if (detailBadge) {
      if (mode === 'actuel') {
        detailBadge.className = 'badge-ep badge-fait';
        detailBadge.textContent = 'Fait établi (2026)';
      } else {
        detailBadge.className = 'badge-ep badge-prop';
        detailBadge.textContent = 'Proposition (modèle type)';
      }
    }
  }

  function render() {
    const rows = onlyChanges ? COMPETENCES_DATA.filter((r) => r.change) : COMPETENCES_DATA;
    if (!rows.some((r) => r.id === selectedId) && rows.length > 0) {
      selectedId = rows[0].id;
    }

    const palette = mode === 'actuel' ? LEVEL_COLORS_ACTUEL : LEVEL_COLORS_FEDERAL;
    const width = Math.max(chartHost.clientWidth || 640, 320);
    const isNarrow = width < 520;
    const labelColW = isNarrow ? 154 : 250;
    const headerH = 40;
    const rowH = isNarrow ? 36 : 34;
    const gap = 6;
    const gridW = width - labelColW - 10;
    const colW = Math.max((gridW - gap * (LEVELS.length - 1)) / LEVELS.length, 30);
    const height = headerH + rows.length * rowH + 10;

    d3.select(chartHost).selectAll('svg').remove();

    const svg = d3
      .select(chartHost)
      .append('svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('width', '100%')
      .attr('height', height)
      .attr('role', 'img')
      .attr(
        'aria-label',
        mode === 'actuel'
          ? 'Matrice des compétences entre commune, région, État et Europe en 2026'
          : 'Matrice des compétences dans un modèle fédéral type'
      );

    // En-têtes de colonnes
    const headers = svg.append('g').attr('transform', `translate(${labelColW}, 0)`);
    LEVELS.forEach((lvl, cIdx) => {
      const x = cIdx * (colW + gap) + colW / 2;
      headers
        .append('text')
        .attr('x', x)
        .attr('y', 19)
        .attr('text-anchor', 'middle')
        .attr('fill', '#17201C')
        .attr('font-size', isNarrow ? '10.5px' : '12px')
        .attr('font-weight', 650)
        .text(isNarrow ? lvl.short.slice(0, 6) + (lvl.short.length > 6 ? '.' : '') : lvl.label);

      headers
        .append('rect')
        .attr('x', cIdx * (colW + gap) + colW * 0.16)
        .attr('y', 27)
        .attr('width', colW * 0.68)
        .attr('height', 3.5)
        .attr('rx', 2)
        .attr('fill', palette[lvl.id]);
    });

    rows.forEach((row, rIdx) => {
      const y = headerH + rIdx * rowH;
      const isSelected = row.id === selectedId;
      const activeLevels = mode === 'actuel' ? row.actuel : row.federal;
      const otherLevels = mode === 'actuel' ? row.federal : row.actuel;
      const isShared = activeLevels.length > 1;

      const g = svg
        .append('g')
        .attr('transform', `translate(0, ${y})`)
        .attr('tabindex', 0)
        .attr('role', 'button')
        .attr('aria-label', `${row.domaine} — niveaux actifs : ${activeLevels.join(', ')}`)
        .style('cursor', 'pointer')
        .on('click', () => {
          selectedId = row.id;
          render();
        })
        .on('keydown', (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectedId = row.id;
            render();
          }
        });

      g.append('rect')
        .attr('x', 0)
        .attr('y', 0)
        .attr('width', width)
        .attr('height', rowH - 3)
        .attr('rx', 6)
        .attr('fill', isSelected ? '#E7F1ED' : rIdx % 2 === 0 ? '#FFFFFF' : '#F7F6F2')
        .attr('stroke', isSelected ? '#1F5143' : 'transparent')
        .attr('stroke-width', isSelected ? 1.5 : 0);

      // Libellé domaine
      g.append('text')
        .attr('x', 10)
        .attr('y', (rowH - 3) / 2 + 4)
        .attr('fill', '#17201C')
        .attr('font-size', isNarrow ? '11px' : '12.5px')
        .attr('font-weight', isSelected ? 700 : 500)
        .text(isNarrow && row.domaine.length > 20 ? row.domaine.slice(0, 19) + '…' : row.domaine);

      // Pastille « Veto » sur les domaines à unanimité en 2026
      if (!isNarrow && mode === 'actuel' && row.hasVeto2026) {
        g.append('rect')
          .attr('x', labelColW - 46)
          .attr('y', (rowH - 3) / 2 - 8)
          .attr('width', 36)
          .attr('height', 16)
          .attr('rx', 8)
          .attr('fill', '#FDF3E3')
          .attr('stroke', '#E7C896');
        g.append('text')
          .attr('x', labelColW - 28)
          .attr('y', (rowH - 3) / 2 + 3.5)
          .attr('text-anchor', 'middle')
          .attr('fill', '#854706')
          .attr('font-size', '9.5px')
          .attr('font-weight', 700)
          .text('Veto');
      }

      // Cellules des 4 niveaux
      LEVELS.forEach((lvl, cIdx) => {
        const x = labelColW + cIdx * (colW + gap);
        const active = activeLevels.includes(lvl.id);
        const changedCell = active !== otherLevels.includes(lvl.id);

        const rect = g
          .append('rect')
          .attr('x', x)
          .attr('y', 5)
          .attr('width', colW)
          .attr('height', rowH - 13)
          .attr('rx', 5)
          .attr('fill', active ? (isShared ? `${palette[lvl.id]}CC` : palette[lvl.id]) : '#EFEFEA')
          .attr('stroke', changedCell ? '#9A5B13' : active ? palette[lvl.id] : '#E1E4DE')
          .attr('stroke-width', changedCell ? 1.6 : 1)
          .attr('stroke-dasharray', !active && changedCell ? '3,2' : null);

        if (duration > 0) {
          rect.attr('opacity', 0.45).transition(d3.transition().duration(duration)).attr('opacity', active ? 1 : 0.7);
        }

        if (active) {
          g.append('text')
            .attr('x', x + colW / 2)
            .attr('y', (rowH - 3) / 2 + 3.5)
            .attr('text-anchor', 'middle')
            .attr('fill', '#FFFFFF')
            .attr('font-size', '10.5px')
            .attr('font-weight', 700)
            .text(isShared ? '○' : '●');
        }
      });
    });

    if (legendEuropeDot) legendEuropeDot.style.backgroundColor = palette.europe;
    if (legendEuropeText) {
      legendEuropeText.textContent = mode === 'actuel' ? 'Europe (UE 2026)' : 'Europe (modèle fédéral)';
    }

    const activeRow = rows.find((r) => r.id === selectedId) ?? rows[0];
    if (activeRow) renderDetail(activeRow);

    if (liveRegion) {
      liveRegion.textContent =
        mode === 'actuel'
          ? `Mode UE actuelle 2026 affiché (${rows.length} domaines).`
          : `Mode modèle fédéral type affiché (${rows.length} domaines).`;
    }
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.modeBtn === 'federal' ? 'federal' : 'actuel';
      if (next === mode) return;
      mode = next;
      modeButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.modeBtn === mode));
      });
      render();
    });
  });

  viewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.viewTab;
      viewTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      if (viewChartPanel) viewChartPanel.hidden = target !== 'chart';
      if (viewTablePanel) viewTablePanel.hidden = target !== 'table';
      if (target === 'chart') render();
    });
  });

  changeToggle?.addEventListener('change', () => {
    onlyChanges = changeToggle.checked;
    render();
  });

  const ro = new ResizeObserver(() => {
    if (!viewChartPanel?.hidden) render();
  });
  ro.observe(chartHost);
  render();
}
