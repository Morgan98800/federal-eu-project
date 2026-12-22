export interface BudgetBar {
  id: string;
  label: string;
  shortLabel: string;
  percent: number;
  unit: 'RNB' | 'PIB';
  group: 'eu' | 'federation';
  year: string;
  etiquette: 'F' | 'P';
  amountNote: string;
  source: string;
  color: string;
}

export const BUDGET_DATA: BudgetBar[] = [
  {
    id: 'eu-2021-2027',
    label: 'UE — Cadre actuel (2021–2027)',
    shortLabel: 'UE 2021–2027',
    percent: 1.13,
    unit: 'RNB',
    group: 'eu',
    year: '2021–2027',
    etiquette: 'F',
    amountNote: 'Enveloppe pluriannuelle actuelle en vigueur',
    source: 'SWP (institut allemand de politique étrangère)',
    color: '#003399',
  },
  {
    id: 'eu-com-hors-ngeu',
    label: 'UE — Commission 2028–2034 (hors dette Covid)',
    shortLabel: 'Commission (hors NGEU)',
    percent: 1.15,
    unit: 'RNB',
    group: 'eu',
    year: 'Proposition juil. 2025',
    etiquette: 'P',
    amountNote: '1 613,8 Md€ (prix constants 2025) hors remboursement NextGenerationEU',
    source: 'Commission européenne, COM(2025) 571',
    color: '#3D62B5',
  },
  {
    id: 'eu-com-total',
    label: 'UE — Commission 2028–2034 (total proposé)',
    shortLabel: 'Commission (total)',
    percent: 1.26,
    unit: 'RNB',
    group: 'eu',
    year: 'Proposition juil. 2025',
    etiquette: 'P',
    amountNote: '1 763,1 Md€ prix constants 2025 (≈ 1 984 Md€ prix courants), dont 149,3 Md€ (0,11 % RNB) pour rembourser NGEU',
    source: 'Commission européenne, COM(2025) 571',
    color: '#1F5143',
  },
  {
    id: 'eu-pe-2026',
    label: 'UE — Parlement européen 2028–2034 (hors dette Covid)',
    shortLabel: 'Parlement (hors NGEU)',
    percent: 1.27,
    unit: 'RNB',
    group: 'eu',
    year: 'Position avr. 2026',
    etiquette: 'P',
    amountNote: '1 789 Md€ (prix constants 2025), soit environ 10 % de plus que la Commission',
    source: 'Parlement européen, 28 avril 2026',
    color: '#2E7473',
  },
  {
    id: 'suisse-2024',
    label: 'Confédération suisse (niveau fédéral seul)',
    shortLabel: 'Suisse (fédéral)',
    percent: 10.2,
    unit: 'PIB',
    group: 'federation',
    year: '2024 (10,1 % en 2023)',
    etiquette: 'F',
    amountNote: 'Hors dépenses des cantons et communes',
    source: 'Administration fédérale des finances (AFF), Compte d’État 2024',
    color: '#9A5B13',
  },
  {
    id: 'usa-2025',
    label: 'États-Unis (gouvernement fédéral)',
    shortLabel: 'États-Unis (fédéral)',
    percent: 23.1,
    unit: 'PIB',
    group: 'federation',
    year: 'Exercice 2025',
    etiquette: 'F',
    amountNote: 'Environ vingt fois la part du budget européen dans la richesse produite',
    source: 'Congressional Budget Office (CBO), 2025',
    color: '#7A4212',
  },
];

export const BUDGET_PENDING_NOTES = [
  'Allemagne, Canada, Belgique et Inde : les séries homogènes 2025–2026 (périmètre « administration centrale seule » selon la définition OCDE/FMI) doivent encore être consolidées avant publication graphique.',
  'Présidence irlandaise (10 octobre 2026) : une source secondaire mentionne une proposition à 1,02 % du RNB. Ce chiffre reste à vérifier dans les documents officiels du Conseil.',
  'Prix constants vs prix courants : la proposition de la Commission représente 1 763,1 Md€ en prix de 2025 mais environ 1 984 Md€ en prix courants (en incluant l’inflation prévue sur 2028–2034).',
];
