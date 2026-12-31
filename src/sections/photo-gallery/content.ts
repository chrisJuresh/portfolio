import { defineContent, z } from '../../kernel/content';

const schema = z.object({
  /** What this Section and the ones after it are, where the first screen cannot say. */
  group: z.string().min(1),
  title: z.string().min(1),
  copy: z.string().min(1),
  /** One stack each, in the order the app draws them, and how many photographs it has:
   *  `<id>-0.avif` is the cover. */
  stacks: z.array(z.object({ id: z.string().min(1), count: z.number().int().min(1).max(6) })).length(18),
  appAlt: z.string().min(1),
});

export const content = defineContent(schema, {
  group: 'Projects',
  title: 'Self-stacking photo gallery',
  copy: 'I tend to take the same picture four or five times. This app piles the repeats into a stack, with the best one on top.',
  stacks: [
    { id: 'shard', count: 5 },
    { id: 'dragonfly', count: 5 },
    { id: 'big-ben', count: 5 },
    { id: 'lookout', count: 5 },
    { id: 'swan', count: 5 },
    { id: 'jellyfish', count: 5 },
    { id: 'boat', count: 5 },
    { id: 'ship', count: 5 },
    { id: 'berries', count: 4 },
    { id: 'chimney', count: 5 },
    { id: 'cockatiel', count: 5 },
    { id: 'butterfly', count: 5 },
    { id: 'chandelier', count: 4 },
    { id: 'pagoda', count: 4 },
    { id: 'neon', count: 4 },
    { id: 'cloister', count: 5 },
    { id: 'footbridge', count: 4 },
    { id: 'gherkin', count: 4 },
  ],
  appAlt: 'The app sorted by best photos, with every picture on a dark page and the repeats stacked behind the best one.',
});
