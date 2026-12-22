import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { FAQ_THEME_MAP, withBase } from '../../utils/labels';

export const GET: APIRoute = async () => {
  const entries = (await getCollection('faq')).sort((a, b) => a.data.ordre - b.data.ordre);

  const docs = entries.map((entry) => ({
    id: entry.id,
    slug: entry.id,
    url: withBase(`/faq/${entry.id}/`),
    ordre: entry.data.ordre,
    question: entry.data.question,
    reponse_courte: entry.data.reponse_courte,
    etiquette: entry.data.etiquette,
    theme: entry.data.theme,
    theme_label: FAQ_THEME_MAP[entry.data.theme] ?? entry.data.theme,
    mots_cles: entry.data.mots_cles,
    synonymes: entry.data.synonymes,
    source: entry.data.source,
    date_source: entry.data.date_source ?? '',
    verifie_le: entry.data.verifie_le,
  }));

  return new Response(JSON.stringify(docs), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
