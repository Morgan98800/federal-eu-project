import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const faits = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/faits' }),
  schema: z.object({
    theme: z.enum([
      'definitions',
      'competences',
      'institutions',
      'budget',
      'defense',
      'droit',
      'opinion',
      'debat',
      'histoire',
    ]),
    etiquette: z.enum(['F', 'P', 'D']),
    enonce: z.string(),
    details: z.string().optional(),
    source: z.string(),
    source_url: z.string().url().optional(),
    date_fait: z.string(),
    verifie_le: z.string(),
    incertitude: z.boolean().optional(),
    note_incertitude: z.string().optional(),
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faq' }),
  schema: z.object({
    question: z.string(),
    reponse_courte: z.string(),
    etiquette: z.enum(['F', 'P', 'D', 'F/P', 'F/D']),
    theme: z.enum([
      'bases',
      'pouvoirs',
      'institutions',
      'argent',
      'defense',
      'identite',
      'comment',
      'debat',
    ]),
    mots_cles: z.array(z.string()).default([]),
    synonymes: z.array(z.string()).default([]),
    source: z.string(),
    source_url: z.string().url().optional(),
    date_source: z.string().optional(),
    verifie_le: z.string(),
    ordre: z.number().int().min(1),
  }),
});

export const collections = { faits, faq };
