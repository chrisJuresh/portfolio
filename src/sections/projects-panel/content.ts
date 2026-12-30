import { defineContent, z } from '../../kernel/content';

/**
 * The Projects Panel's Content, and its schema.
 *
 * Every word the Section draws is here. The Rail's are not: it is one piece of
 * furniture standing on the page rather than a thing this Section draws (#192),
 * so its words are the Kernel's — src/kernel/rail/content.ts. NOTES.md says
 * where each of these came from and what was cut.
 */
const schema = z.object({
  /** The Section's accessible name, and the word the Cut Title stands in for. */
  masthead: z.string().min(1),
  /**
   * Two authored lines, not one string left to wrap. Where the break falls is
   * part of the composition — the second line is the one the Frame passes in
   * front of — so it is authored rather than a consequence of the column's width.
   */
  subheading: z.tuple([z.string().min(1), z.string().min(1)]),
  copy: z.array(z.string().min(1)).min(1),
  /**
   * The Frame's address field. Content and not a Token, because it is a fact
   * about the project rather than a length: it is the address the vault has on
   * the machine the recording was made on. The render's own field is empty —
   * it was captured with no chrome — so there was nothing here to measure and
   * this is authored.
   */
  frame: z.object({ address: z.string().min(1) }),
  /** Read in order, which is why the markup is an <ol>. */
  points: z
    .array(
      z.object({
        title: z.string().min(1),
        figure: z.string().min(1),
      }),
    )
    .min(1),
});

export type ProjectsPanelContent = z.output<typeof schema>;

export const content = defineContent(schema, {
  masthead: 'Projects',
  subheading: ['Self-stacking', 'photo gallery'],
  frame: { address: '127.0.0.1:8770' },
  copy: [
    'My photos were spread across years of old computer and phone backups. Those held ' +
      'about 1.4 million files, and most of them were duplicates or weren’t photos at ' +
      'all. I built an app that found the real ones, kept one copy of each and put them ' +
      'all on one page, which I can open on my phone too. I tend to take the same picture ' +
      'four or five times, so it piles the repeats into a stack with the best one on top.',
  ],
  points: [
    {
      title: 'Grouping by time',
      figure: 'Didn’t work, because some repeats were taken minutes apart',
    },
    {
      title: 'Comparing pictures',
      figure: 'The camera can move and it still matches. A vision model settles the close calls',
    },
    {
      title: 'Best photos first',
      figure: 'It learned which ones I like from what I’ve put on Instagram',
    },
    {
      title: 'Deleting safely',
      figure: 'Every deletion was logged and every file I kept was checked',
    },
  ],
});
