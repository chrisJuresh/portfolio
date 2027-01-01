import { defineContent, z } from '../../kernel/content';

const entry = z.object({
  org: z.string().min(1),
  /** What it was awarded, on a line of its own. */
  grade: z.string().min(1).optional(),
  years: z.string().min(1),
});

const listing = z.object({
  heading: z.string().min(1),
  entries: z.array(entry).min(1),
});

const link = z.object({ text: z.string().min(1), href: z.string().min(1) });

const schema = z.object({
  name: z.string().min(1),
  location: z.string().min(1),
  bio: z.string().min(1),
  work: listing,
  education: listing,
  contact: z.object({ heading: z.string().min(1), entries: z.array(link).min(1) }),
  /** The switch's one name, and the word it shows on each theme. */
  toggle: z.object({
    name: z.string().min(1),
    onPaper: z.string().min(1),
    onDark: z.string().min(1),
  }),
  /** The word that rises behind the skyline, and the link that goes to it. */
  projects: z.string().min(1),
  /** In display order. `file` is its name in design/photos/picks.json. */
  photos: z.object({
    label: z.string().min(1),
    items: z.array(z.object({ file: z.string().min(1), alt: z.string().min(1) })).min(3),
  }),
});

export const content = defineContent(schema, {
  name: 'Christian Juresh',
  location: 'London, UK',
  bio: 'I’m a software engineer on an integration team, shipping work end to end — backend, platform and frontend.',
  work: {
    heading: 'Work Experience',
    entries: [
      { org: 'Third Bridge Group Limited', years: '2024–Present' },
      { org: 'Royal College of Radiologists', years: '2022–2024' },
    ],
  },
  education: {
    heading: 'Education',
    entries: [{ org: 'BSc (Hons) Computer Science, QMUL', grade: '1st · 82%', years: '2021–2024' }],
  },
  contact: {
    heading: 'Contact',
    entries: [
      { text: 'christianjuresh@gmail.com', href: 'mailto:christianjuresh@gmail.com' },
      { text: 'github.com/chrisJuresh', href: 'https://github.com/chrisJuresh' },
      { text: 'linkedin.com/in/chrisjuresh', href: 'https://linkedin.com/in/chrisjuresh' },
    ],
  },
  toggle: { name: 'Dark mode', onPaper: 'dark', onDark: 'light' },
  projects: 'Projects',
  photos: {
    label: 'Photographs',
    items: [
      { file: 'clivia', alt: 'Clivia in bloom' },
      { file: 'gherkin', alt: '30 St Mary Axe, London' },
      { file: 'court', alt: 'The Great Court at the British Museum' },
      { file: 'jellyfish', alt: 'Two jellyfish' },
      { file: 'towers', alt: 'Glass towers at blue hour' },
      { file: 'aloe', alt: 'Spiral aloe' },
      { file: 'rotunda', alt: 'A rotunda under a glass dome' },
      { file: 'plane', alt: 'The Shard with a passing plane' },
      { file: 'beacon', alt: 'The sun behind a lantern' },
      { file: 'palm-house', alt: 'The Palm House at Kew' },
      { file: 'tunnel', alt: 'A foot tunnel under the Thames' },
      { file: 'rose', alt: 'A single rose in low light' },
      { file: 'curves', alt: 'A curved building lit at dusk' },
      { file: 'steps', alt: 'Steps between two buildings' },
      { file: 'jade-vine', alt: 'Jade vine, Kew Gardens' },
      { file: 'concrete', alt: 'A walkway at night' },
      { file: 'fog', alt: 'Canary Wharf in fog' },
      { file: 'vault', alt: 'A vaulted ceiling' },
      { file: 'daisy', alt: 'A pink daisy' },
      { file: 'corridor', alt: 'A long arched corridor' },
      { file: 'bulbs', alt: 'Hanging lights over a street' },
      { file: 'arrow-slit', alt: 'A cross-shaped arrow slit in a stone wall' },
      { file: 'anthurium', alt: 'Pink anthurium' },
      { file: 'boat', alt: 'A red boat on the Thames' },
      { file: 'forest', alt: 'A stream through a forest' },
      { file: 'tracks', alt: 'Curving railway tracks' },
      { file: 'sunset', alt: 'Sunset over the rooftops' },
      { file: 'moonrise', alt: 'The moon above a tree at dusk' },
    ],
  },
});
