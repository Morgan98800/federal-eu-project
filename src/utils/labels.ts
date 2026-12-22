export type EpistemicCode = 'F' | 'P' | 'D' | 'F/P' | 'F/D';

export const EPISTEMIC_LABELS: Record<EpistemicCode, string> = {
  F: 'Fait établi',
  P: 'Proposition',
  D: 'Débat',
  'F/P': 'Fait + Proposition',
  'F/D': 'Fait + Débat',
};

export const EPISTEMIC_SHORT: Record<EpistemicCode, string> = {
  F: 'Fait établi',
  P: 'Proposition',
  D: 'Débat',
  'F/P': 'Fait / Proposition',
  'F/D': 'Fait / Débat',
};

export const FAQ_THEMES = [
  { id: 'bases', label: 'Bases', description: 'Définitions et origines de l’idée fédérale' },
  { id: 'pouvoirs', label: 'Pouvoirs et compétences', description: 'Qui décide quoi et selon quelles règles de vote' },
  { id: 'institutions', label: 'Institutions', description: 'Commission, Parlement, Conseil et réformes proposées' },
  { id: 'argent', label: 'Argent et budget', description: 'Budget de l’UE, ressources propres, impôts et dette' },
  { id: 'defense', label: 'Défense et diplomatie', description: 'Armées nationales, SAFE, OTAN et politique étrangère' },
  { id: 'identite', label: 'Identité et quotidien', description: 'Langues, nationalité, retraites, régions et Erasmus+' },
  { id: 'comment', label: 'Comment y arriver ?', description: 'Révision des traités, référendums et sortie de l’UE' },
  { id: 'debat', label: 'Débat et opinion', description: 'Sondages, arguments pour/contre et alternatives' },
] as const;

export const FAQ_THEME_MAP: Record<string, string> = Object.fromEntries(
  FAQ_THEMES.map((t) => [t.id, t.label])
);

export const FAIT_THEMES = [
  { id: 'definitions', label: 'Définitions' },
  { id: 'competences', label: 'Compétences et vote' },
  { id: 'institutions', label: 'Institutions' },
  { id: 'budget', label: 'Budget 2028–2034' },
  { id: 'defense', label: 'Défense et Ukraine' },
  { id: 'droit', label: 'Droit et révision' },
  { id: 'opinion', label: 'Opinion publique' },
  { id: 'debat', label: 'Débat politique' },
  { id: 'histoire', label: 'Histoire' },
] as const;

export const FAIT_THEME_MAP: Record<string, string> = Object.fromEntries(
  FAIT_THEMES.map((t) => [t.id, t.label])
);

export const LAST_VERIFIED_DATE = '22 décembre 2026';
export const LAST_VERIFIED_ISO = '2026-12-22';

export function withBase(path: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}` || '/';
}

export function formatDateFr(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const [, y, m, d] = match;
  const months = [
    'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
  ];
  const monthName = months[Number(m) - 1] ?? m;
  return `${Number(d)} ${monthName} ${y}`;
}
