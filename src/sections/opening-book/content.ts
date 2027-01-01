import { defineContent, z } from '../../kernel/content';

/**
 * The words of the Opening Book Section. NOTES.md has where each claim comes
 * from, and which numbers are Opening Book's own and will move with it.
 */
const throwSchema = z.object({
  /** The throw the three pictures follow, named as the app names it. */
  title: z.string().min(1),
  /** How it is thrown and where to aim, in the app's own words. */
  how: z.string().min(1),
  /** Who throws it, and how often. */
  record: z.string().min(1),
  clipAlt: z.string().min(1),
  tabletAlt: z.string().min(1),
  /** What to say to the tablet. */
  say: z.string().min(1),
});

const schema = z.object({
  /** PROJECTS, drawn here only for a reader whose page does not hold the page's own word. */
  masthead: z.string().min(1),
  title: z.string().min(1),
  game: z.string().min(1),
  copy: z.array(z.string().min(1)).min(1),
  /** Whose match data and whose game this is made from. */
  credit: z.string().min(1),
  link: z.object({ text: z.string().min(1), href: z.url() }),
  /** The Model's own words, and the two buttons that move the Sun. */
  model: z.object({ alt: z.string().min(1), choose: z.string().min(1) }),
  sides: z.object({
    t: z.object({ name: z.string().min(1), light: z.string().min(1) }),
    ct: z.object({ name: z.string().min(1), light: z.string().min(1) }),
  }),
  film: z.object({ pause: z.string().min(1), play: z.string().min(1) }),
  tablet: z.object({ title: z.string().min(1), note: z.string().min(1) }),
  throws: z.object({ t: throwSchema, ct: throwSchema }),
});

export type OpeningBookContent = z.output<typeof schema>;

export const content = defineContent(schema, {
  masthead: 'Projects',
  title: 'Opening Book',
  game: 'for Counter-Strike 2',
  copy: [
    'Professional players throw the same grenades from the same spots, match after match. ' +
      'I went through 1,877 of their games, kept the throws that several of them repeat, and ' +
      'put all 2,452 on 3D models of ten maps.',
    'A script then threw them in the game and filmed it, so you can see where to aim and ' +
      'where they land.',
  ],
  credit: 'Match data: CS2 S-Tier Demos. Maps and game pictures ©\u00a0Valve.',
  link: { text: 'cs2.chrisj.uk', href: 'https://cs2.chrisj.uk' },
  model: {
    alt:
      'A 3D model of the map Mirage with its roofs cut off, lit by a low sun. Thin lines show ' +
      'the paths of the most thrown grenades, and labels name where they land.',
    choose: 'Choose a side',
  },
  sides: {
    t: { name: 'T side', light: 'Sunset' },
    ct: { name: 'CT side', light: 'Sunrise' },
  },
  film: {
    pause: 'Pause the clip',
    play: 'Play the clip',
  },
  tablet: {
    title: 'On a tablet while I play',
    note:
      'It shows me the throw for the moment I’m in, and I can ask for another one out loud.',
  },
  throws: {
    t: {
      title: 'Window smoke from T spawn',
      how: 'Jump throw, holding forward. Aim just below the bottom right corner of the balcony with the hanging rug.',
      record: '147 pros, 1,571 rounds',
      clipAlt:
        'The throw in the game: a smoke grenade aimed at a balcony with a rug over it, then the smoke filling a window on the other side of the map.',
      tabletAlt:
        'The tablet on the T side. It says “Window smoke”, with the picture to aim at, where to stand, a small map and four other throws.',
      say: '“Book, smoke for window”',
    },
    ct: {
      title: 'A ramp molotov from ticket booth',
      how: 'Run forward and throw. Aim just above the right side of the tall strapped crate.',
      record: '68 pros, 2,421 rounds',
      clipAlt:
        'The throw in the game: a molotov thrown over a crate on the run, then fire spreading under the arch at A ramp.',
      tabletAlt:
        'The tablet on the CT side. It says “A ramp molotov”, with the picture to aim at, where to stand, a small map and four other throws.',
      say: '“Book, molotov for A ramp”',
    },
  },
});
