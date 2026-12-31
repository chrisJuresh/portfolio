import { defineContent, z } from '../../kernel/content';

const schema = z.object({
  /** What this Section and the ones after it are, where the first screen cannot say. */
  group: z.string().min(1),
  title: z.string().min(1),
  copy: z.string().min(1),
  /** One stack each, in the order the app draws them, and how many photographs it has:
   *  `<id>-0.avif` is the cover. */
  stacks: z.array(z.object({ id: z.string().min(1), count: z.number().int().min(1).max(6) })).length(12),
  appAlt: z.string().min(1),
});

export const content = defineContent(schema, {
  group: 'Projects',
  title: 'Self-stacking photo gallery',
  copy: 'I tend to take the same picture four or five times. This app piles the repeats into a stack, with the best one on top.',
  stacks: [
    { id: 'shard', count: 6 },
    { id: 'dragonfly', count: 6 },
    { id: 'big-ben', count: 5 },
    { id: 'lookout', count: 6 },
    { id: 'swan', count: 6 },
    { id: 'jellyfish', count: 6 },
    { id: 'boat', count: 6 },
    { id: 'ship', count: 6 },
    { id: 'berries', count: 5 },
    { id: 'chimney', count: 6 },
    { id: 'cockatiel', count: 6 },
    { id: 'butterfly', count: 6 },
  ],
  appAlt: 'The app sorted by best photos, with every picture on a dark page and the repeats stacked behind the best one.',
});
