import { defineContent, z } from '../../kernel/content';

/**
 * The Opening Book Section's Content, and its schema.
 *
 * The words on the Tablet and beside each standing spot are not here: they are the cs2 project's
 * own, and arrive with the Throws (throws.ts). Every number below was counted out of that
 * project's data. NOTES.md says which field each one is.
 */
const schema = z.object({
  /** PROJECTS, in the landing's slot, as on every Showcase. */
  masthead: z.string().min(1),
  /** Four authored lines: where they break is part of the composition. */
  title: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1)]),
  copy: z.array(z.string().min(1)).min(1),
  links: z.array(z.object({ text: z.string().min(1), href: z.string().startsWith('https://') })).min(1),
  stage: z.object({
    /** What the Model is a picture of. */
    alt: z.string().min(1),
    /** The name of the group of standing spots, and the line that says they can be pressed. */
    spots: z.string().min(1),
  }),
  tablet: z.object({ label: z.string().min(1) }),
  /** How a throw in somebody's game gets to the Tablet, in order. The last is the Tablet. */
  steps: z
    .array(z.object({ title: z.string().min(1), figure: z.string().min(1) }))
    .length(4),
  credit: z.string().min(1),
});

export type OpeningBookContent = z.output<typeof schema>;

export const content = defineContent(schema, {
  masthead: 'Projects',
  title: ['Where to', 'stand and', 'what to', 'throw'],
  copy: [
    'In Counter-Strike 2 you can throw a smoke grenade over a row of houses and have it ' +
      'land in one particular window, if you know where to stand and where to aim. ' +
      'Opening Book works those throws out from professional games and shows you how to ' +
      'do each one.',
  ],
  links: [
    { text: 'Live site', href: 'https://cs2.chrisj.uk' },
    { text: 'Source', href: 'https://github.com/chrisJuresh/cs2' },
  ],
  stage: {
    alt:
      'A pale model of the Counter-Strike map Mirage with its roofs off, seen from above. ' +
      'Curved lines show real grenade throws flying over its walls.',
    spots: 'Pick a spot to stand in',
  },
  tablet: { label: 'What the tablet shows when you stand there' },
  steps: [
    {
      title: 'Read the games',
      figure:
        'I used data from 1,877 professional games. It says where grenades were thrown from ' +
        'and where they landed.',
    },
    {
      title: 'Find the throws',
      figure:
        'Throws that match are grouped, and the steadiest real one is kept. That leaves ' +
        '2,452 over ten maps.',
    },
    {
      title: 'Film each one',
      figure:
        'A script throws it in the actual game, and keeps the clip if it lands where the ' +
        'professionals’ did.',
    },
    {
      title: 'Put it on a tablet',
      figure:
        'It shows the next throw for where I am in the round, and I can ask for one out loud. ' +
        'FACEIT may not allow it.',
    },
  ],
  credit:
    'Mirage and the game’s pictures belong to Valve. Match data: cs2-s-tier-demos. This is a ' +
    'fan project.',
});
