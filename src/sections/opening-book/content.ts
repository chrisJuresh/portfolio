import { defineContent, z } from '../../kernel/content';

const schema = z.object({
  title: z.string().min(1),
  copy: z.string().min(1),
  link: z.object({ text: z.string().min(1), href: z.string().min(1) }),
  /** The model at sunrise. Its marks are in places.json, which the capture writes. */
  sunriseAlt: z.string().min(1),
  /** Said once the sun has crossed the map. */
  sides: z.string().min(1),
  smokes: z.string().min(1),
  /** What the smokes on the model land on. */
  target: z.string().min(1),
  sunsetAlt: z.string().min(1),
  /** One of those smokes as it was filmed. */
  film: z.string().min(1),
  check: z.string().min(1),
  aim: z.object({ caption: z.string().min(1), alt: z.string().min(1) }),
  land: z.object({ caption: z.string().min(1), alt: z.string().min(1) }),
  tablet: z.string().min(1),
  voice: z.string().min(1),
  tabletAlt: z.string().min(1),
  credit: z.string().min(1),
});

export const content = defineContent(schema, {
  title: 'An opening book for Counter-Strike',
  copy: 'Chess players learn their openings from a book of what the masters played. I made one for Counter-Strike 2 out of 1,877 professional games. It has the places players hold and the grenades they throw, on a model of each map.',
  link: { text: 'Open the book', href: 'https://cs2.chrisj.uk' },
  sunriseAlt:
    'A roofless model of the map Mirage in cool light from the east, with five places to defend from marked on it: Catwalk, Van, B short, Window and Ticket booth.',
  sides: 'The side you pick sets the light: sunrise for the defenders, sunset for the attackers.',
  smokes: 'These are five smoke grenades for the same window, each from a different place the attackers start.',
  target: 'Window',
  sunsetAlt: 'The same model in warm light from the west, with five arcs from the attackers’ end of the map to one window.',
  film: 'The throws were all made again in the game itself, and filmed.',
  check: 'A script copies the professional’s run-up, aim and release, then checks that the grenade lands where theirs did.',
  aim: {
    caption: 'Where to aim',
    alt: 'The player’s view of an alley under a blue sky, with a smoke grenade in one hand and the crosshair beside a balcony with a rug over it.',
  },
  land: { caption: 'Where it lands', alt: 'The window in the middle of the map, filled with smoke.' },
  tablet: 'While I play, a tablet next to the monitor shows me a throw that fits the moment.',
  voice: 'I can ask it for one out loud, too.',
  tabletAlt:
    'The tablet’s page in the colours of sunset. It says Connector flash, left click, over a large picture of where to aim, with a line each on where to stand and what to aim at.',
  credit: 'Match data: CS2 S-Tier Demos. Maps and game pictures © Valve',
});
