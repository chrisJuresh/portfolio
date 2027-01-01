import { defineContent, z } from '../../kernel/content';

const schema = z.object({
  /** What this Section and the ones after it are, where the first screen cannot say. */
  group: z.string().min(1),
  title: z.string().min(1),
  copy: z.string().min(1),
  /** One stack each, in the order the app draws them, and how many photographs it has.
   *  The first of each is the cover. */
  stacks: z.array(z.object({ id: z.string().min(1), count: z.number().int().min(1).max(8) })).length(36),
  appAlt: z.string().min(1),
});

export const content = defineContent(schema, {
  group: 'Projects',
  title: 'Self-stacking photo gallery',
  copy: 'I tend to take the same picture four or five times. This app piles the repeats into a stack, with the best one on top.',
  stacks: [
    { id: 'shard', count: 3 },
    { id: 'dragonfly', count: 4 },
    { id: 'big-ben', count: 2 },
    { id: 'lookout', count: 4 },
    { id: 'fish', count: 8 },
    { id: 'dome', count: 1 },
    { id: 'cockatiel', count: 5 },
    { id: 'neon', count: 3 },
    { id: 'boat', count: 2 },
    { id: 'moon', count: 1 },
    { id: 'strelitzia', count: 1 },
    { id: 'footbridge', count: 3 },
    { id: 'butterfly', count: 8 },
    { id: 'ring', count: 3 },
    { id: 'towers', count: 1 },
    { id: 'jade-vine', count: 2 },
    { id: 'swan', count: 6 },
    { id: 'chess', count: 4 },
    { id: 'cat', count: 4 },
    { id: 'jellyfish', count: 4 },
    { id: 'arcade', count: 1 },
    { id: 'chimney', count: 2 },
    { id: 'daisy', count: 3 },
    { id: 'ship', count: 2 },
    { id: 'giraffe', count: 2 },
    { id: 'porthole', count: 5 },
    { id: 'dahlia', count: 6 },
    { id: 'sunset', count: 4 },
    { id: 'forest', count: 1 },
    { id: 'cells', count: 1 },
    { id: 'narrowboat', count: 1 },
    { id: 'wing', count: 1 },
    { id: 'berries', count: 5 },
    { id: 'slinky', count: 5 },
    { id: 'robin', count: 3 },
    { id: 'spiral', count: 1 },
  ],
  appAlt: 'The app sorted by best photos, with every picture on a dark page and the repeats stacked behind the best one.',
});
