import { defineContent, z } from '../../kernel/content';

const link = z.object({ text: z.string().min(1), href: z.string().min(1) });

const schema = z.object({
  /** Two with a picture. `file` is a name under /portfolio/img/apps/. */
  pictured: z
    .array(
      z.object({
        title: z.string().min(1),
        note: z.string().min(1),
        link,
        file: z.string().min(1),
        alt: z.string().min(1),
      }),
    )
    .length(2),
  heading: z.string().min(1),
  listed: z
    .array(
      z.object({
        title: z.string().min(1),
        note: z.string().min(1),
        year: z.string().min(1),
        href: z.string().min(1),
      }),
    )
    .min(1),
});

export const content = defineContent(schema, {
  pictured: [
    {
      title: 'Film Index',
      note: 'They Shoot Pictures, Don’t They? turns thousands of critics’ polls into one ranking of 26,552 films. This is my app for working through it at home. It keeps track of who has seen what and plays the films from my own server.',
      link: { text: 'Live demo', href: 'https://demo.films.chrisj.uk' },
      file: 'films',
      alt: 'A grid of numbered film posters starting with Citizen Kane, Vertigo and 2001: A Space Odyssey, beside filters for decade, colour and genre.',
    },
    {
      title: 'TF2 Cosmetics',
      note: 'The hats of Team Fortress 2 on the characters who can wear them, with prices. Paste in your Steam profile and it shows which ones you own. It’s a fan project and makes no money.',
      link: { text: 'Live site', href: 'https://tf2-cosm.vercel.app' },
      file: 'tf2',
      alt: 'A grid of Team Fortress 2 characters in hats, masks and shoes, each with a price.',
    },
  ],
  heading: 'Other work',
  listed: [
    {
      title: 'NHS Consultant Recruitment',
      note: 'A prototype of the job I was doing by hand at the Royal College of Radiologists, with a 44-column spreadsheet and a lot of email. It won my university’s project prize.',
      year: '2024',
      href: 'https://github.com/chrisJuresh/qmul-coursework/tree/main/final-year-project',
    },
    {
      title: 'a3watch',
      note: 'Watches the hard drives in my home server without waking them up, and works out what did when one spins up.',
      year: '2026',
      href: 'https://github.com/chrisJuresh/dashboard',
    },
    {
      title: 'Worktree Guard',
      note: 'Stops two AI coding agents overwriting each other’s work. I use it on this site.',
      year: '2026',
      href: 'https://github.com/chrisJuresh/skills',
    },
    {
      title: 'Record Engine',
      note: 'Films a website from a script, one frame at a time, so the video is smooth even when the computer is busy.',
      year: '2026',
      href: 'https://github.com/chrisJuresh/record',
    },
    {
      title: 'Image Classifier',
      note: 'A university assignment to sort tiny photos into ten kinds of thing. The target was 94% and mine got 95%.',
      year: '2024',
      href: 'https://github.com/chrisJuresh/qmul-coursework/tree/main/neural-networks',
    },
    {
      title: 'paperWiz',
      note: 'Puts a picture on one monitor and fills the others with the most common colour in it.',
      year: '2021–2026',
      href: 'https://github.com/chrisJuresh/paperWiz',
    },
  ],
});
