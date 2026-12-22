import MiniSearch from 'minisearch';
import { normalizeText, expandQueryTerms } from '../data/searchSynonyms';
import { withBase } from '../utils/labels';

export interface FaqDoc {
  id: string;
  slug: string;
  url: string;
  ordre: number;
  question: string;
  reponse_courte: string;
  etiquette: 'F' | 'P' | 'D' | 'F/P' | 'F/D';
  theme: string;
  theme_label: string;
  mots_cles: string[];
  synonymes: string[];
  source: string;
  date_source: string;
  verifie_le: string;
}

export interface SearchHit {
  id: string;
  type: 'faq' | 'page';
  url: string;
  title: string;
  excerpt: string;
  etiquette?: FaqDoc['etiquette'];
  themeLabel?: string;
  source?: string;
  date?: string;
}

interface PagefindModule {
  init?: () => Promise<void>;
  search: (query: string) => Promise<{
    results: Array<{
      data: () => Promise<{
        url: string;
        meta?: { title?: string };
        excerpt?: string;
      }>;
    }>;
  }>;
}

let cachedDocs: FaqDoc[] | null = null;
let cachedIndex: MiniSearch<FaqDoc & { _keywords: string }> | null = null;
let cachedPagefind: PagefindModule | null | false = null;

export async function loadFaqIndex(): Promise<{
  docs: FaqDoc[];
  index: MiniSearch<FaqDoc & { _keywords: string }>;
}> {
  if (cachedDocs && cachedIndex) {
    return { docs: cachedDocs, index: cachedIndex };
  }

  const res = await fetch(withBase('/api/faq-index.json'));
  if (!res.ok) {
    throw new Error('Impossible de charger l’index de la FAQ.');
  }
  const docs = (await res.json()) as FaqDoc[];

  const index = new MiniSearch<FaqDoc & { _keywords: string }>({
    fields: ['question', 'reponse_courte', '_keywords', 'theme_label', 'source'],
    storeFields: ['id', 'slug', 'url', 'question', 'reponse_courte', 'etiquette', 'theme', 'theme_label', 'source', 'date_source', 'verifie_le'],
    processTerm: (term) => normalizeText(term) || null,
    searchOptions: {
      boost: { question: 3.5, _keywords: 2.5, theme_label: 1.5, reponse_courte: 1.2 },
      prefix: true,
      fuzzy: (term) => (term.length >= 4 ? 0.25 : term.length >= 3 ? 0.2 : false),
    },
  });

  const indexed = docs.map((doc) => ({
    ...doc,
    _keywords: [...doc.mots_cles, ...doc.synonymes].join(' '),
  }));

  index.addAll(indexed);
  cachedDocs = docs;
  cachedIndex = index;
  return { docs, index };
}

async function loadPagefind(): Promise<PagefindModule | null> {
  if (cachedPagefind === false) return null;
  if (cachedPagefind) return cachedPagefind;

  try {
    const pfPath = withBase('/pagefind/pagefind.js');
    const mod = (await import(/* @vite-ignore */ pfPath)) as PagefindModule;
    if (typeof mod?.init === 'function') {
      await mod.init();
    }
    cachedPagefind = mod;
    return mod;
  } catch {
    cachedPagefind = false;
    return null;
  }
}

export function stripHtml(html: string): string {
  const el = document.createElement('div');
  el.innerHTML = html;
  return (el.textContent || el.innerText || '').replace(/\s+/g, ' ').trim();
}

export async function searchHybrid(rawQuery: string, limitFaq = 8, limitPages = 4): Promise<{
  faqHits: SearchHit[];
  pageHits: SearchHit[];
  fallbackSuggestions: FaqDoc[];
}> {
  const normalized = normalizeText(rawQuery);
  const { docs, index } = await loadFaqIndex();

  if (normalized.length < 2) {
    return {
      faqHits: [],
      pageHits: [],
      fallbackSuggestions: docs.slice(0, 5),
    };
  }

  const expandedTerms = expandQueryTerms(normalized);
  const scoreById = new Map<string, { score: number; doc: FaqDoc }>();

  // 1) Recherche directe (avec tolérance floue + préfixes)
  const primary = index.search(normalized, { combineWith: 'AND' });
  for (const r of primary) {
    const doc = docs.find((d) => d.id === r.id);
    if (doc) scoreById.set(doc.id, { score: r.score * 2.2, doc });
  }

  // 2) Recherche élargie avec synonymes
  if (expandedTerms.length > 0) {
    const expandedQuery = expandedTerms.join(' ');
    const secondary = index.search(expandedQuery, { combineWith: 'OR' });
    for (const r of secondary) {
      const doc = docs.find((d) => d.id === r.id);
      if (!doc) continue;
      const existing = scoreById.get(doc.id);
      if (existing) {
        existing.score += r.score;
      } else {
        scoreById.set(doc.id, { score: r.score, doc });
      }
    }
  }

  const faqHits: SearchHit[] = Array.from(scoreById.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limitFaq)
    .map(({ doc }) => ({
      id: doc.id,
      type: 'faq',
      url: doc.url,
      title: doc.question,
      excerpt: doc.reponse_courte,
      etiquette: doc.etiquette,
      themeLabel: doc.theme_label,
      source: doc.source,
      date: doc.verifie_le,
    }));

  // 3) Recherche plein texte Pagefind sur les pages éditoriales (hors doublons FAQ)
  const pageHits: SearchHit[] = [];
  const pf = await loadPagefind();
  if (pf) {
    try {
      const pfRes = await pf.search(rawQuery);
      const seenUrls = new Set(faqHits.map((h) => h.url));
      for (const item of pfRes.results.slice(0, 12)) {
        const data = await item.data();
        const rawUrl = data.url.endsWith('/') ? data.url : `${data.url}/`;
        const url = rawUrl.startsWith(withBase('/')) ? rawUrl : withBase(rawUrl);
        if (seenUrls.has(url) || url.includes('/faq/')) continue;
        seenUrls.add(url);
        pageHits.push({
          id: `page:${url}`,
          type: 'page',
          url,
          title: data.meta?.title?.replace(/\s*[|–-]\s*Atlas civique.*$/i, '') || url,
          excerpt: stripHtml(data.excerpt || ''),
        });
        if (pageHits.length >= limitPages) break;
      }
    } catch {
      // Fallback transparent sur MiniSearch si Pagefind n'est pas disponible
    }
  }

  const fallbackSuggestions = faqHits.length === 0 ? docs.slice(0, 4) : [];
  return { faqHits, pageHits, fallbackSuggestions };
}

export function badgeClass(code?: FaqDoc['etiquette']): { label: string; cls: string } {
  switch (code) {
    case 'F':
      return { label: 'Fait établi', cls: 'badge-ep badge-fait' };
    case 'P':
      return { label: 'Proposition', cls: 'badge-ep badge-prop' };
    case 'D':
      return { label: 'Débat', cls: 'badge-ep badge-debat' };
    case 'F/P':
      return { label: 'Fait / Proposition', cls: 'badge-ep badge-prop' };
    case 'F/D':
      return { label: 'Fait / Débat', cls: 'badge-ep badge-debat' };
    default:
      return { label: 'Page guide', cls: 'badge-ep badge-fait' };
  }
}
