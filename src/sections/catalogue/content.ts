import { defineContent, z } from '../../kernel/content';

/**
 * The Catalogue's Content, and its schema.
 *
 * Every word the Section draws is here: the head, the Entries, the placeholder's
 * own label, and the colophon. The Rail's name for the Section is not — the Rail
 * is the Kernel's (src/kernel/rail/content.ts). NOTES.md says which of these words
 * are placeholders and what a real Entry replaces.
 */
const link = z.object({
  text: z.string().min(1),
  href: z.string().min(1),
});

const entry = z.object({
  /** The project's name, set in the serif. The column may break it. */
  title: z.string().min(1),
  /**
   * When, and what it was made with: the small tracked line under the title.
   * Two strings rather than one, so the Editor offers each on its own and the
   * separator between them stays the composition's.
   */
  year: z.string().min(1),
  made: z.string().min(1),
  /** One paragraph, and one only. The Catalogue says a little about many things. */
  note: z.string().min(1),
  /**
   * Where the project lives. Optional, because not every project has a public
   * home, and an absent link is what says so — the layout leaves the slot empty.
   */
  link: link.optional(),
  /**
   * The Still. `file` names a picture under assets/stills/ and is resolved at
   * BUILD, so an Entry naming a picture that is not there fails `pnpm build`
   * rather than shipping a 404; an Entry naming none is drawn as the placeholder.
   * `alt` is the only description of the picture a reader who cannot see it is
   * given, so it is required even while the picture is a placeholder.
   */
  still: z.object({
    file: z.string().min(1).optional(),
    alt: z.string().min(1),
  }),
});

const schema = z.object({
  /** The Section's accessible name, and the word at the head of the column. */
  masthead: z.string().min(1),
  standfirst: z.string().min(1),
  /** What a placeholder Still says in its corner, in words. */
  placeholder: z.string().min(1),
  /** In the order they are read down the page. An <ol>, so the numbers are the
   *  list's own and never typed. */
  entries: z.array(entry).min(1),
  /** The last line of the Section, and the only link in it that is not an Entry's. */
  colophon: link,
});

export type CatalogueContent = z.output<typeof schema>;

export const content = defineContent(schema, {
  masthead: 'Other work',
  standfirst: 'Things I’ve made, mostly for my own use, and two university projects.',
  placeholder: 'No screenshot yet',
  entries: [
    {
      title: 'Record Engine',
      year: '2026',
      made: 'TypeScript · Chrome DevTools Protocol · ffmpeg',
      note:
        'If you record a clip of your website and then change the site, you have to record ' +
        'it all over again. Here the scrolling and the pauses are written as code, and a ' +
        'new clip just means running it again. It doesn’t film the screen as it plays. It ' +
        'has Chrome draw one frame at a time and saves each one, which keeps the video ' +
        'smooth even when the computer is busy.',
      link: { text: 'Source', href: 'https://github.com/chrisJuresh/record' },
      still: {
        file: 'record-engine.webp',
        alt:
          'The Record Engine’s dark interface previewing a scroll of an example page, with a ' +
          'slider underneath for stepping through the frames and more on the right for the timings.',
      },
    },
    {
      title: 'Film Index',
      year: '2026',
      made: 'SvelteKit · SQLite · Rust · Tauri',
      note:
        'They Shoot Pictures, Don’t They? is a site that combines thousands of critics’ ' +
        'polls into one ranking of 26,552 films. You won’t find them all on one streaming ' +
        'service, so I built an app for working through the list at home. It keeps track ' +
        'of who has seen what and plays films from my own server. If your browser can’t ' +
        'play a file, the server converts it while you watch. The public demo has the ' +
        'ranking and the lists, but doesn’t play films.',
      link: { text: 'Live demo', href: 'https://demo.films.chrisj.uk' },
      still: {
        file: 'film-index.webp',
        alt:
          'Film Index in dark mode, with filters for decade, colour and genre beside a grid of ' +
          'numbered film posters that starts with Citizen Kane, Vertigo, 2001: A Space Odyssey ' +
          'and Tokyo Story.',
      },
    },
    {
      title: 'TF2 Cosmetics Catalogue',
      year: '2026',
      made: 'Next.js · Blender · Cloudflare Workers',
      note:
        'Team Fortress 2 has a huge number of hats, and players trade them with each ' +
        'other. The site shows them on the characters who can wear them, with prices ' +
        'from September 2026. If your Steam inventory is public, you can paste in your profile ' +
        'and see which ones you own. I couldn’t reuse the wiki’s pictures, so these are ' +
        'made in Blender from the game’s own models. AI agents wrote the code from a list ' +
        'of tasks. It’s a fan project and makes no money.',
      link: { text: 'Live site', href: 'https://tf2-cosm.vercel.app' },
      still: {
        file: 'tf2-cosmetics.webp',
        alt:
          'The TF2 Cosmetics Catalogue, a grid of Team Fortress 2 characters in hats, masks and ' +
          'shoes, each with a price, beside a box for your Steam profile and some search filters.',
      },
    },
    {
      title: 'NHS Consultant Recruitment',
      year: '2024',
      made: 'Django · SvelteKit · TypeScript',
      note:
        'While I was at university I also worked at the Royal College of Radiologists. ' +
        'Before most hospitals can advertise for a consultant radiologist, the College ' +
        'checks the job description, and later it helps put together the interview panel. ' +
        'I handled that on my own, with a 44-column spreadsheet and a lot of email. My ' +
        'final-year project was a prototype app for doing the same work, with a diagram ' +
        'showing how far each job description has got. It got 92.7% and won the project ' +
        'prize.',
      link: {
        text: 'Source',
        href: 'https://github.com/chrisJuresh/qmul-coursework/tree/main/final-year-project',
      },
      still: {
        file: 'rcr-job-plan.webp',
        alt:
          'A review form listing questions about a job description, each with a tick if it’s ' +
          'covered, the page it’s on, the hospital’s comments and a box for the College’s.',
      },
    },
    {
      title: 'a3watch',
      year: '2026',
      made: 'Python · SvelteKit',
      note:
        'The hard drives in my home server are supposed to be asleep most of the time, but ' +
        'ordinary monitoring software can wake them up just by checking on them. a3watch ' +
        'reads the counters Linux already keeps, and leaves a sleeping drive alone. When ' +
        'one does spin up, it gives the likely cause and how sure it is, or says it can’t ' +
        'tell. It reckons it costs me 2p a year in electricity at most.',
      link: { text: 'Source', href: 'https://github.com/chrisJuresh/dashboard' },
      still: { alt: 'There’s no screenshot of a3watch yet.' },
    },
    {
      title: 'Worktree Guard',
      year: '2026',
      made: 'Python · Git · Claude Code',
      note:
        'If two AI coding agents work in the same folder, one can overwrite what the other ' +
        'just did and neither will notice. Git can give each task its own copy of the ' +
        'folder, called a worktree, but an agent that’s only asked to use one may decide ' +
        'its change is too small to bother. This checks each edit before it happens and ' +
        'blocks any that would land in the main copy. An agent could still find a way ' +
        'round it, but it stops the usual accidents. I use it on this site.',
      link: { text: 'Source', href: 'https://github.com/chrisJuresh/skills' },
      still: { alt: 'There’s no screenshot of this one yet.' },
    },
    {
      title: 'Image Classifier',
      year: '2024',
      made: 'Python · PyTorch',
      note:
        'This was a university assignment to sort tiny photos into ten kinds of thing, ' +
        'like ships, frogs and lorries. We were given an unusual design to build, where ' +
        'each layer has more than one set of filters and learns how much to trust each for ' +
        'the picture it’s looking at. The target was 94%. An early version of mine got ' +
        '91%. Making the network deeper, changing the optimiser and training for three ' +
        'times as long got it to 95%.',
      link: {
        text: 'Source',
        href: 'https://github.com/chrisJuresh/qmul-coursework/tree/main/neural-networks',
      },
      still: {
        file: 'cifar-cnn.webp',
        alt:
          'Two graphs over 150 rounds of training. Accuracy climbs unevenly from about 21% to ' +
          '95%, just past the 94% target, while the error falls towards zero.',
      },
    },
    {
      title: 'paperWiz',
      year: '2021–2026',
      made: 'C# · WPF · Bash',
      note:
        'One wallpaper rarely suits every screen. With paperWiz you pick a picture for one ' +
        'monitor and it fills the others with the most common colour in it. If the picture ' +
        'is small or tall, it gets a border in the same colour instead of being stretched. ' +
        'I started it in 2021 as a Linux script. The Windows app came later, and puts your ' +
        'wallpapers back when you sign in.',
      link: { text: 'Source', href: 'https://github.com/chrisJuresh/paperWiz' },
      still: { alt: 'There’s no screenshot of paperWiz yet.' },
    },
  ],
  colophon: { text: 'The rest is on GitHub', href: 'https://github.com/chrisJuresh' },
});
