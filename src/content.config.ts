import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every story is one Markdown file in src/content/stories/.
// See README.md ("Publish a new story") for what each field means.
const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      highlight: z.string().optional(),
      dek: z.string(),
      desk: z.enum(['india', 'world', 'money', 'gulf', 'sports']),
      date: z.coerce.date(),
      cover: image(),
      coverAlt: z.string(),
      credit: z.string(),
      stats: z.array(z.object({ value: z.string(), label: z.string() })).max(3).default([]),
      charcha: z.string().optional(),
      answers: z.array(z.string()).max(4).optional(),
      fact: z.string().optional(),
      sources: z.string(),
      instagram: z.string().url().optional(),
      slides: z.array(image()).default([]),
      draft: z.boolean().default(false),
    }),
});

export const collections = { stories };
