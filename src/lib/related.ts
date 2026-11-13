import type { CollectionEntry } from 'astro:content';

type WorkEntry = CollectionEntry<'work'>;

// Ranks other projects by shared tags, then by same category, then by order.
export function relatedWork(current: WorkEntry, all: WorkEntry[], limit = 3): WorkEntry[] {
  const currentTags = new Set(current.data.tags);

  return all
    .filter((entry) => entry.id !== current.id)
    .map((entry) => {
      const sharedTags = entry.data.tags.filter((tag) => currentTags.has(tag)).length;
      const sameCategory = entry.data.category === current.data.category ? 1 : 0;
      return { entry, score: sharedTags * 2 + sameCategory };
    })
    .sort((a, b) => b.score - a.score || a.entry.data.order - b.entry.data.order)
    .slice(0, limit)
    .map(({ entry }) => entry);
}

export function sortWork(entries: WorkEntry[]): WorkEntry[] {
  return [...entries].sort((a, b) => a.data.order - b.data.order || b.data.year - a.data.year);
}
