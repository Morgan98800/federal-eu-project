import { searchHybrid, badgeClass } from './search';

interface Atlas3DHandle {
  mode: (fed: boolean) => void;
  poids: (col: number, idx: number, on: boolean) => void;
  detruire: () => void;
}

declare global {
  interface Window {
    AtlasCivique3D?: {
      monter: (
        refs: Record<string, unknown>,
        opts: { relief: string; nuit: string; manuel?: boolean; perdu?: (lost: boolean) => void }
      ) => Promise<Atlas3DHandle>;
    };
  }
}

const POUR_TEXTS = [
  'Unie, l’Europe compterait davantage face aux États-Unis et à la Chine.',
  'Un seul pays ne pourrait plus tout bloquer.',
  'Le gouvernement européen répondrait devant un Parlement élu.',
  'Un budget à 1 % ne suffit pas pour la défense ou l’industrie.',
];

const CONTRE_TEXTS = [
  'La démocratie vit d’abord dans chaque pays, avec sa langue et ses médias.',
  'Français et Néerlandais ont dit « non » à une constitution européenne en 2005.',
  'Sans droit de veto, ils craignent de peser moins.',
  'Les pays qui versent le plus craignent de payer encore davantage.',
];

export function initAtlas3DHome(config: { reliefUrl: string; nuitUrl: string; faqBaseUrl: string }): void {
  const byId = <T extends HTMLElement = HTMLElement>(id: string): T | null =>
    document.getElementById(id) as T | null;

  const racine = byId('atlas-racine');
  if (!racine) return;

  const refs = {
    racine,
    section: byId('atlas-section'),
    mer: byId('atlas-mer'),
    fond: byId('atlas-fond'),
    colle1: byId('atlas-colle1'),
    colle2: byId('atlas-colle2'),
    atlas: byId('atlas-canvas'),
    hero: byId('atlas-hero'),
    ecart: byId('atlas-ecart'),
    niv: byId('atlas-niv'),
    pause: byId('atlas-pause'),
    pieces: byId('atlas-pieces'),
    balance: byId('atlas-balance'),
    nuit: byId('atlas-nuit'),
    niveaux: {
      europe: byId('niv-europe'),
      etats: byId('niv-etats'),
      regions: byId('niv-regions'),
      socle: byId('niv-socle'),
    },
    sujets: {
      monnaie: byId('sujet-monnaie'),
      commerce: byId('sujet-commerce'),
      armee: byId('sujet-armee'),
      diplomatie: byId('sujet-diplomatie'),
      impots: byId('sujet-impots'),
      impots2: byId('sujet-impots2'),
      ecole: byId('sujet-ecole'),
      retraites: byId('sujet-retraites'),
    },
    valeurs: [byId('val-0'), byId('val-1'), byId('val-2')],
    noms: [byId('nom-0'), byId('nom-1'), byId('nom-2')],
  };

  let handle: Atlas3DHandle | null = null;
  let fed = false;

  // 1) Monter le moteur Three.js (atlas3d.js)
  let attempts = 0;
  const fallback = (err?: unknown) => {
    racine.classList.add('panne');
    if (err) console.warn('3D indisponible, affichage des aperçus statiques.', err);
  };

  const boot = () => {
    const lib = window.AtlasCivique3D;
    if (!lib) {
      if (attempts++ < 200) {
        window.setTimeout(boot, 75);
      } else {
        fallback();
      }
      return;
    }

    lib
      .monter(refs, {
        relief: config.reliefUrl,
        nuit: config.nuitUrl,
        perdu: (lost) => {
          racine.classList.toggle('pret', !lost);
        },
      })
      .then((m) => {
        handle = m;
        racine.classList.add('pret');
        m.mode(fed);
      })
      .catch(fallback);
  };

  boot();

  // 2) Bascule Aujourd'hui / Europe fédérale (#decide)
  const btnActuel = byId<HTMLButtonElement>('btn-mode-actuel');
  const btnFederal = byId<HTMLButtonElement>('btn-mode-federal');
  const legendeEl = byId('decide-legende');

  function setMode(nextFed: boolean) {
    fed = nextFed;
    if (btnActuel && btnFederal) {
      btnActuel.setAttribute('aria-pressed', String(!fed));
      btnFederal.setAttribute('aria-pressed', String(fed));
      btnActuel.style.background = fed ? 'transparent' : '#E5B25D';
      btnActuel.style.color = fed ? '#F3ECDD' : '#10241D';
      btnFederal.style.background = fed ? '#E5B25D' : 'transparent';
      btnFederal.style.color = fed ? '#10241D' : '#F3ECDD';
    }
    if (legendeEl) {
      legendeEl.textContent = fed
        ? 'Ce que proposent les fédéralistes : une armée et une diplomatie communes. L’école et les retraites ne bougent pas.'
        : 'Vingt-sept pays, vingt-sept armées. L’Europe, elle, gère l’euro et le commerce.';
    }
    if (handle) handle.mode(fed);
  }

  btnActuel?.addEventListener('click', () => setMode(false));
  btnFederal?.addEventListener('click', () => setMode(true));

  // 3) Balance 3D en laiton (#peser)
  const poidsState: Record<string, boolean> = {};
  const verdictEl = byId('peser-verdict');
  const argBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-arg-col]'));

  argBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const col = Number(btn.dataset.argCol);
      const idx = Number(btn.dataset.argIdx);
      const key = `${col}-${idx}`;
      const nextOn = !poidsState[key];
      poidsState[key] = nextOn;

      btn.setAttribute('aria-pressed', String(nextOn));
      const dot = btn.querySelector<HTMLElement>('.rond');
      if (dot) dot.style.background = nextOn ? '#E5B25D' : 'rgba(0,0,0,0)';

      if (handle) handle.poids(col, idx, nextOn);

      const nPour = [0, 1, 2, 3].filter((i) => poidsState[`0-${i}`]).length;
      const nContre = [0, 1, 2, 3].filter((i) => poidsState[`1-${i}`]).length;
      const total = nPour + nContre;

      let text = '';
      if (nextOn) {
        text = col === 0 ? POUR_TEXTS[idx] : CONTRE_TEXTS[idx];
      } else if (total === 0) {
        text = 'Touchez un argument pour le poser sur la balance.';
      } else if (nPour === nContre) {
        text = 'Équilibre parfait.';
      } else if (nPour > nContre) {
        text = 'Pour vous, ça penche du côté du pour.';
      } else {
        text = 'Pour vous, ça penche du côté du contre.';
      }

      if (verdictEl) verdictEl.textContent = text;
    });
  });

  // 4) Éventail de cartes 3D (#cartes)
  let openCard = -1;
  const cardBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-flip-idx]'));

  function updateCards() {
    cardBtns.forEach((btn) => {
      const i = Number(btn.dataset.flipIdx);
      const k = i - 2;
      const on = openCard === i;
      btn.setAttribute('aria-pressed', String(on));
      btn.style.zIndex = String(on ? 9 : 5 - Math.abs(k));
      btn.style.transform = on
        ? `translate3d(calc(var(--pas) * ${k * 0.94}), -14px, 130px) rotateY(0deg) rotateZ(0deg)`
        : `translate3d(calc(var(--pas) * ${k}), calc(${Math.abs(k) * 14}px + var(--leve, 0px)), ${-Math.abs(k) * 40}px) rotateY(${k * -9}deg) rotateZ(${k * 1.6}deg)`;

      const inner = btn.querySelector<HTMLElement>('.tourne');
      if (inner) inner.style.transform = on ? 'rotateY(180deg)' : 'rotateY(0deg)';
    });
  }

  cardBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.flipIdx);
      openCard = openCard === i ? -1 : i;
      updateCards();
    });
  });
  updateCards();

  // 5) Recherche nocturne branchée sur notre vrai moteur MiniSearch + Pagefind (52 FAQ)
  const searchInput = byId<HTMLInputElement>('nuit-search-input');
  const answerBox = byId('nuit-answer-box');
  const answerBadge = byId('nuit-answer-badge');
  const answerQ = byId('nuit-answer-q');
  const answerR = byId('nuit-answer-r');
  const answerSource = byId('nuit-answer-source');
  const answerLink = byId<HTMLAnchorElement>('nuit-answer-link');
  const otherList = byId('nuit-other-results');
  const suggestionsBox = byId('nuit-suggestions');

  let searchTimer: number | undefined;

  async function runNightSearch(query: string) {
    if (!answerBox || !suggestionsBox || !answerQ || !answerR || !answerLink || !otherList) return;
    const trimmed = query.trim();

    if (trimmed.length < 2) {
      answerBox.hidden = true;
      suggestionsBox.hidden = false;
      return;
    }

    try {
      const { faqHits, pageHits } = await searchHybrid(trimmed, 4, 2);
      const top = faqHits[0] ?? pageHits[0];

      if (!top) {
        answerBox.hidden = false;
        suggestionsBox.hidden = false;
        if (answerBadge) {
          answerBadge.className = 'badge-ep badge-debat';
          answerBadge.textContent = 'Aucun résultat exact';
        }
        answerQ.textContent = `Aucune fiche exacte pour « ${trimmed} »`;
        answerR.textContent = 'Essayez un mot plus simple (ex. veto, budget, armée, langues, retraites, Draghi) ou parcourez les 52 fiches.';
        if (answerSource) answerSource.textContent = '';
        answerLink.href = config.faqBaseUrl;
        answerLink.textContent = 'Parcourir les 52 questions';
        otherList.innerHTML = '';
        return;
      }

      suggestionsBox.hidden = true;
      answerBox.hidden = false;
      // Re-déclenche l'animation 3D de dépliage uniquement quand la question change
      if (answerQ.textContent !== top.title) {
        answerBox.classList.remove('reponse');
        void answerBox.offsetWidth;
        answerBox.classList.add('reponse');
      }

      if (answerBadge) {
        const b = badgeClass(top.etiquette);
        answerBadge.className = b.cls;
        answerBadge.textContent = top.type === 'page' ? 'Page du guide' : b.label;
      }
      answerQ.textContent = top.title;
      answerR.textContent = top.excerpt;
      if (answerSource) {
        answerSource.textContent = top.source ? `Source : ${top.source}` : '';
      }
      answerLink.href = top.url;
      answerLink.textContent = top.type === 'page' ? 'Ouvrir cette page' : 'Lire la fiche complète';

      const others = [...faqHits.slice(1), ...pageHits.filter((p) => p.url !== top.url)].slice(0, 3);
      otherList.innerHTML = '';
      if (others.length > 0) {
        for (const item of others) {
          const a = document.createElement('a');
          a.href = item.url;
          a.className = 'nuit-other-link';
          a.textContent = item.title;
          otherList.appendChild(a);
        }
      }
    } catch {
      // Silencieux si l'index tarde à charger
    }
  }

  searchInput?.addEventListener('input', () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => runNightSearch(searchInput.value), 110);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-nuit-idea]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.nuitIdea || '';
      if (searchInput) {
        searchInput.value = q;
        searchInput.focus();
        runNightSearch(q);
      }
    });
  });

  // Focus auto sur le champ de recherche quand on clique "Posez votre question" dans le hero
  byId('hero-jump-question')?.addEventListener('click', () => {
    window.setTimeout(() => searchInput?.focus(), 420);
  });
}
