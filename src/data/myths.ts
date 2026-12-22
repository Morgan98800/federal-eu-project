export interface MythRow {
  id: string;
  idee: string;
  verite: string;
  etiquette: 'F' | 'P' | 'D';
  source: string;
  faqSlug: string;
}

export const MYTHS_DATA: MythRow[] = [
  {
    id: 'langue',
    idee: '« On perdrait notre langue »',
    verite: 'Non : l’UE compte 24 langues officielles. La Suisse, le Canada, la Belgique et l’Inde montrent qu’une fédération peut être multilingue.',
    etiquette: 'F',
    source: 'Règlement n° 1/1958',
    faqSlug: 'faudra-t-il-parler-anglais',
  },
  {
    id: 'nationalite',
    idee: '« On perdrait notre nationalité »',
    verite: 'La citoyenneté européenne « s’ajoute » à la nationalité (art. 20 TFUE) sans la remplacer. Dans les modèles proposés, elle reste double.',
    etiquette: 'F',
    source: 'TFUE art. 20',
    faqSlug: 'perdrait-on-la-nationalite-francaise',
  },
  {
    id: 'impots',
    idee: '« Plus d’impôts automatiquement »',
    verite: 'Ce n’est pas automatique. Un budget fédéral peut remplacer des dépenses nationales plutôt que s’y ajouter. C’est un débat politique ouvert.',
    etiquette: 'D',
    source: 'Débat budgétaire 2028–2034',
    faqSlug: 'une-europe-federale-egale-plus-impots',
  },
  {
    id: 'retraites',
    idee: '« Bruxelles touchera à nos retraites »',
    verite: 'Aujourd’hui, ce sont les États qui décident. Les projets fédéralistes laissent en général la protection sociale aux États.',
    etiquette: 'P',
    source: 'TFUE art. 153 ; projets fédéraux',
    faqSlug: 'nos-retraites-seraient-elles-decidees-a-bruxelles',
  },
  {
    id: 'armee',
    idee: '« Une armée européenne remplace la nôtre »',
    verite: 'Rien de tel n’existe aujourd’hui. Le dispositif SAFE finance des achats nationaux réalisés en commun entre au moins deux pays.',
    etiquette: 'F',
    source: 'Règlement SAFE, 27 mai 2025',
    faqSlug: 'existe-t-il-une-armee-europeenne',
  },
  {
    id: 'tout',
    idee: '« Bruxelles décide de tout »',
    verite: 'Les lois européennes sont votées par les ministres nationaux et les députés élus. De nombreux domaines restent strictement nationaux.',
    etiquette: 'F',
    source: 'TUE art. 16 ; TFUE art. 2 à 6',
    faqSlug: 'qui-decide-quoi-aujourdhui',
  },
  {
    id: 'grands-petits',
    idee: '« Les grands pays écrasent les petits »',
    verite: 'La majorité qualifiée exige 55 % des États représentant au moins 65 % de la population, ce qui protège les deux camps.',
    etiquette: 'F',
    source: 'TUE art. 16',
    faqSlug: 'les-petits-pays-seraient-ils-ecrases',
  },
  {
    id: 'euro',
    idee: '« Il faut obligatoirement avoir l’euro »',
    verite: 'Aujourd’hui, non (Danemark, Suède, Pologne…). Dans une future fédération, la question reste ouverte et à définir.',
    etiquette: 'D',
    source: 'Traités UE (21 pays dans la zone euro)',
    faqSlug: 'faut-il-avoir-leuro-pour-faire-partie-dune-federation',
  },
  {
    id: 'sortie',
    idee: '« On ne pourra plus sortir »',
    verite: 'Aujourd’hui, l’article 50 TUE permet de quitter l’UE (comme l’a montré le Brexit). Pour une future fédération, cela resterait à écrire dans la constitution.',
    etiquette: 'D',
    source: 'TUE art. 50',
    faqSlug: 'pourrait-on-quitter-une-europe-federale',
  },
];
