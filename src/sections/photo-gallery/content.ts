import { defineContent, z } from '../../kernel/content';

const schema = z.object({
  /** What this Section and the ones after it are, where the first screen cannot say. */
  group: z.string().min(1),
  title: z.string().min(1),
  copy: z.array(z.string().min(1)).min(1),
  /** One pile each, best photograph first: `<id>-0.avif` to `<id>-4.avif`. */
  stacks: z.array(z.string().min(1)).length(8),
  desktopAlt: z.string().min(1),
  phoneAlt: z.string().min(1),
});

export const content = defineContent(schema, {
  group: 'Projects',
  title: 'Self-stacking photo gallery',
  copy: [
    'I tend to take the same picture four or five times. This app piles the repeats into a stack, with the best one on top.',
    'It started with 1.4 million files from old computers and phones. Most were duplicates or weren’t photos at all. It kept one copy of each real one and put them all on a single page.',
  ],
  stacks: ['shard', 'dragonfly', 'big-ben', 'cockatiel', 'boat', 'ship', 'swan', 'chimney'],
  desktopAlt: 'The gallery sorted by best photos, with every picture on one dark page.',
  phoneAlt: 'The same gallery on a phone.',
});
