import { defineContent, z } from '../../kernel/content';

const schema = z.object({
  title: z.string().min(1),
  copy: z.string().min(1),
  /** Said on the way down. */
  offline: z.string().min(1),
  /** Said at the last level, beside the restaurant's own card. */
  stations: z.string().min(1),
  stationsAlt: z.string().min(1),
  mapAlt: z.string().min(1),
  link: z.object({ text: z.string().min(1), href: z.string().min(1) }),
  credit: z.string().min(1),
});

export const content = defineContent(schema, {
  title: 'Every Eater guide in London on one map',
  copy: 'Eater has published hundreds of guides to eating in London, and each one is a separate article with its own little map. I put them all on one, where a restaurant appears once however many guides it’s in.',
  offline:
    'The first visit downloads about 90 MB of streets, rail lines and write-ups. After that it works on the Tube, with no signal.',
  stations: 'Pick a restaurant to see how far you’d walk to a station.',
  stationsAlt:
    'Noble Rot Soho: Tottenham Court Road is 1 minute away, for the Central, Elizabeth and Northern lines. Leicester Square is 7 minutes away, for the Piccadilly line.',
  mapAlt: 'The map of London at night, with restaurants as red dots and the Tube lines in their own colours.',
  link: { text: 'Open the map', href: 'https://eater.chrisj.uk' },
  credit: '© OpenStreetMap',
});
