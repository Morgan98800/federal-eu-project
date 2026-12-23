import Lenis from 'lenis';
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

const CHIP_DETAILS: Record<string, { titre: string; actuel: string; federal: string; article: string }> = {
  'sujet-monnaie': {
    titre: 'Monnaie (zone euro)',
    actuel: 'Déjà gérée au niveau européen par la BCE indépendante (21 pays depuis janvier 2026).',
    federal: 'Reste au niveau fédéral européen.',
    article: 'Art. 3 TFUE',
  },
  'sujet-commerce': {
    titre: 'Commerce extérieur & douanes',
    actuel: 'Compétence exclusive de l’UE : elle négocie seule les accords commerciaux.',
    federal: 'Reste une compétence fédérale exclusive.',
    article: 'Art. 3 TFUE',
  },
  'sujet-armee': {
    titre: 'Armée & défense',
    actuel: '27 armées nationales, vote à l’unanimité. Prêts SAFE (150 Md€) pour achats en commun.',
    federal: 'Proposition fédérale : défense intégrée et fin du droit de veto (fortement débattu).',
    article: 'Art. 31 & 42(7) TUE',
  },
  'sujet-diplomatie': {
    titre: 'Politique étrangère',
    actuel: 'Chaque État garde sa diplomatie et peut bloquer une sanction par son veto.',
    federal: 'Proposition fédérale : diplomatie commune décidée à la majorité qualifiée.',
    article: 'Art. 31 TUE',
  },
  'sujet-impots': {
    titre: 'Impôts nationaux',
    actuel: 'Chaque pays fixe librement ses impôts (toute harmonisation exige l’unanimité).',
    federal: 'Les États et régions conservent leurs propres impôts nationaux et locaux.',
    article: 'Art. 113 TFUE',
  },
  'sujet-impots2': {
    titre: 'Budget UE & ressources propres',
    actuel: 'Limité à ~1,13 % du RNB et bloqué par l’unanimité (accord 2028–2034 reporté à jan. 2027).',
    federal: 'Proposition fédérale : ressources propres directes votées en codécision sans veto.',
    article: 'Art. 311–312 TFUE',
  },
  'sujet-ecole': {
    titre: 'Écoles & universités',
    actuel: 'Décidées par les États, régions et communes. L’UE soutient seulement Erasmus+.',
    federal: 'Ne bouge pas : l’éducation reste aux États, régions et communes.',
    article: 'Art. 6 TFUE',
  },
  'sujet-retraites': {
    titre: 'Retraites & protection sociale',
    actuel: 'Chaque pays fixe son âge de départ, ses cotisations et ses prestations.',
    federal: 'Ne bouge pas : la protection sociale reste nationale dans les projets fédéraux.',
    article: 'Art. 153 TFUE',
  },
};

const RISING_CHIPS = new Set(['sujet-armee', 'sujet-diplomatie', 'sujet-impots2']);

export function initAtlas3DHome(config: { reliefUrl: string; nuitUrl: string; faqBaseUrl: string }): void {
  const byId = <T extends HTMLElement = HTMLElement>(id: string): T | null =>
    document.getElementById(id) as T | null;

  const racine = byId('atlas-racine');
  if (!racine) return;

  // 0) Smooth scroll Lenis (lisse la molette par crans sur desktop pour déplier la 3D sans à-coups)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  let lenis: Lenis | null = null;
  if (!reducedMotion && finePointer) {
    lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    const raf = (time: number) => {
      lenis?.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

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
  let activeChipId: string | null = null;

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

  // 2) Bascule Aujourd'hui / Europe fédérale + puces cliquables (#decide)
  const btnActuel = byId<HTMLButtonElement>('btn-mode-actuel');
  const btnFederal = byId<HTMLButtonElement>('btn-mode-federal');
  const legendeEl = byId('decide-legende');
  const chipTitleEl = byId('decide-chip-title');
  const chipArticleEl = byId('decide-chip-article');
  const chipEls = Array.from(document.querySelectorAll<HTMLElement>('.puce'));

  function refreshLegend() {
    if (activeChipId && CHIP_DETAILS[activeChipId]) {
      const info = CHIP_DETAILS[activeChipId];
      if (chipTitleEl) {
        chipTitleEl.hidden = false;
        chipTitleEl.textContent = info.titre;
      }
      if (chipArticleEl) {
        chipArticleEl.hidden = false;
        chipArticleEl.textContent = info.article;
      }
      if (legendeEl) {
        legendeEl.textContent = fed ? info.federal : info.actuel;
      }
    } else {
      if (chipTitleEl) chipTitleEl.hidden = true;
      if (chipArticleEl) chipArticleEl.hidden = true;
      if (legendeEl) {
        legendeEl.textContent = fed
          ? 'Ce que proposent les fédéralistes : une armée, une diplomatie et un budget communs. L’école et les retraites ne bougent pas.'
          : 'Vingt-sept pays, vingt-sept armées. L’Europe, elle, gère déjà l’euro et le commerce.';
      }
    }

    // Atténue les puces immobiles en mode fédéral pour faire ressortir immédiatement ce qui change
    chipEls.forEach((el) => {
      const isSelected = el.id === activeChipId;
      const isRising = RISING_CHIPS.has(el.id);
      el.classList.toggle('puce-active', isSelected);
      el.classList.toggle('puce-attenuated', fed && !isRising && !isSelected);
    });
  }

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
    refreshLegend();
    if (handle) handle.mode(fed);
  }

  btnActuel?.addEventListener('click', () => setMode(false));
  btnFederal?.addEventListener('click', () => setMode(true));

  chipEls.forEach((chip) => {
    chip.setAttribute('role', 'button');
    chip.setAttribute('tabindex', '0');
    const selectChip = () => {
      activeChipId = activeChipId === chip.id ? null : chip.id;
      refreshLegend();
    };
    chip.addEventListener('click', selectChip);
    chip.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectChip();
      }
    });
  });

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
      // Fallback silencieux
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

  byId('hero-jump-question')?.addEventListener('click', () => {
    window.setTimeout(() => searchInput?.focus(), 420);
  });
}
