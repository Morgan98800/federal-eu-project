export interface FederationRow {
  pays: string;
  langues: string;
  armee: string;
  autonomie: string;
}

export const FEDERATIONS_DATA: FederationRow[] = [
  {
    pays: 'États-Unis',
    langues: 'Pas de langue officielle fédérale définie par la Constitution',
    armee: 'Fédérale',
    autonomie: 'Forte (impôts et droit pénal propres aux États)',
  },
  {
    pays: 'Allemagne',
    langues: 'Allemand',
    armee: 'Fédérale',
    autonomie: 'Länder : écoles, police, culture ; représentés au Bundesrat',
  },
  {
    pays: 'Suisse',
    langues: '4 (allemand, français, italien, romanche)',
    armee: 'Fédérale (milice)',
    autonomie: 'Cantons très autonomes, impôts cantonaux, démocratie directe',
  },
  {
    pays: 'Canada',
    langues: '2 (anglais, français)',
    armee: 'Fédérale',
    autonomie: 'Provinces : santé, éducation',
  },
  {
    pays: 'Belgique',
    langues: '3 (néerlandais, français, allemand)',
    armee: 'Fédérale',
    autonomie: 'Régions et communautés très puissantes',
  },
  {
    pays: 'Inde',
    langues: 'Hindi et anglais au niveau de l’Union ; 22 langues reconnues',
    armee: 'Fédérale',
    autonomie: 'États organisés sur base linguistique',
  },
];
