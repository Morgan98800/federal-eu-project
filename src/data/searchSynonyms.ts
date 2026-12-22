/**
 * Normalisation Unicode NFD sans accents pour la recherche française.
 */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Dictionnaire de synonymes maison (formes normalisées sans accents).
 * Permet par exemple : "veto" -> "unanimite", "bruxelles" -> "commission".
 */
export const SEARCH_SYNONYMS: Record<string, string[]> = {
  veto: ['unanimite', 'bloquer', 'blocage', 'droit'],
  unanimite: ['veto', 'bloquer'],
  bruxelles: ['commission', 'ue', 'institutions'],
  commission: ['bruxelles', 'executif', 'gouvernement'],
  secu: ['protection sociale', 'retraite', 'sante'],
  retraite: ['protection sociale', 'secu', 'pension'],
  retraites: ['protection sociale', 'secu', 'pension'],
  impot: ['fiscalite', 'taxe', 'budget', 'ressources propres'],
  impots: ['fiscalite', 'taxe', 'budget', 'ressources propres'],
  taxe: ['fiscalite', 'impot', 'ressources propres'],
  taxes: ['fiscalite', 'impot', 'ressources propres'],
  armee: ['defense', 'militaire', 'otan', 'safe'],
  defense: ['armee', 'militaire', 'otan', 'safe', 'rearmement'],
  sortir: ['article 50', 'quitter', 'brexit', 'frexit'],
  frexit: ['article 50', 'quitter', 'sortir', 'brexit'],
  brexit: ['article 50', 'quitter', 'sortir'],
  cfp: ['budget', '2028', '2034', 'rnb'],
  budjet: ['budget', 'argent', 'cfp', 'rnb'],
  budget: ['argent', 'cfp', 'rnb', 'ressources propres'],
  sondage: ['opinion', 'eurobarometre', 'confiance'],
  sondages: ['opinion', 'eurobarometre', 'confiance'],
  draghi: ['federalisme pragmatique', 'oviedo', 'louvain', 'plusieurs vitesses'],
  etats: ['federation', 'confederation'],
  ecole: ['education', 'universite', 'erasmus'],
  hopital: ['sante', 'protection sociale'],
  langue: ['anglais', 'multilingue', 'traduction'],
  langues: ['anglais', 'multilingue', 'traduction'],
  dette: ['emprunt', 'nextgenerationeu', 'ngeu', 'covid'],
  ukraine: ['pret', 'defense', 'elargissement'],
  schengen: ['frontieres', 'asile', 'frontex'],
  climat: ['biodiversite', 'environnement'],
};

/**
 * Étend une requête normalisée avec ses synonymes directs.
 */
export function expandQueryTerms(normalizedQuery: string): string[] {
  const tokens = normalizedQuery.split(' ').filter((t) => t.length >= 2);
  const expanded = new Set<string>(tokens);

  if (normalizedQuery.includes('etats unis d europe') || normalizedQuery.includes('etats-unis d europe')) {
    expanded.add('federation');
  }

  for (const token of tokens) {
    const syns = SEARCH_SYNONYMS[token];
    if (syns) {
      for (const syn of syns) {
        for (const piece of normalizeText(syn).split(' ')) {
          if (piece.length >= 2) expanded.add(piece);
        }
      }
    }
  }

  return Array.from(expanded);
}
