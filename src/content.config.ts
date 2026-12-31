import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const status = z.enum(['Live', 'Completed', 'Tinkering']);

const work = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      category: z.enum(['Digital Systems', 'Data & Reporting', 'Experiments']),
      year: z.number().int(),
      // Optional display label for the year (e.g. "2025–2026"). `year` stays a
      // number so it can still be sorted on; cards and detail pages show this.
      yearLabel: z.string().optional(),
      status,
      coverImage: z.object({ src: image(), alt: z.string() }),
      featured: z.boolean().default(false),
      order: z.number().default(100),
      tags: z.array(z.string()).default([]),
      technologies: z.array(z.string()).default([]),
      // Showcase format (approved case-study HTML): presence of `kicker`
      // switches the detail page to ShowcaseLayout (no cover, no facts panel).
      kicker: z.string().optional(),
      heroTitle: z.string().optional(),
      chips: z.array(z.string()).optional(),
      placeholder: z.boolean().default(false),
    }),
});

const play = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/play' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      section: z.enum(['digital-experiments', 'beyond-the-screen']),
      kind: z.enum(['entry', 'article']),
      date: z.coerce.date(),
      status: status.optional(),
      coverImage: z.object({ src: image(), alt: z.string() }),
      embed: z.string().optional(),
      // Showcase format (same as work): presence of `kicker` switches the
      // detail page to ShowcaseLayout.
      kicker: z.string().optional(),
      heroTitle: z.string().optional(),
      chips: z.array(z.string()).optional(),
      tags: z.array(z.string()).default([]),
      placeholder: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

export const collections = { work, play };
