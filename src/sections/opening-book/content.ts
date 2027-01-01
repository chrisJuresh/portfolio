import { defineContent, z } from '../../kernel/content';

const schema = z.object({
  title: z.string().min(1),
  copy: z.string().min(1),
  /** Said once all but five of the grenades have gone. */
  spawns: z.object({
    line: z.string().min(1),
    copy: z.string().min(1),
    link: z.object({ text: z.string().min(1), href: z.string().min(1) }),
    /** Under each picture, before its number, and after how many players throw it. */
    spawn: z.string().min(1),
    players: z.string().min(1),
  }),
  tablet: z.object({
    line: z.string().min(1),
    copy: z.string().min(1),
    alt: z.string().min(1),
  }),
  modelAlt: z.string().min(1),
  aimAlt: z.string().min(1),
  credit: z.string().min(1),
});

export const content = defineContent(schema, {
  title: 'The grenades professionals keep throwing',
  copy: 'These come out of 1,877 professional Counter-Strike games: every grenade that at least three players throw from the same place with the same aim. There are 2,452. Here are the 219 for attacking Mirage.',
  spawns: {
    line: 'Where you start a round is luck. Five of Mirage’s starting places each have their own smoke for the same window.',
    copy: 'Every throw is played back in the real game and filmed, so you can see where to stand, what to aim at and where it lands.',
    link: { text: 'Look through them all', href: 'https://cs2.chrisj.uk' },
    spawn: 'Spawn',
    players: 'players',
  },
  tablet: {
    line: 'I can’t remember all five, so a tablet beside the screen shows me the one for where I’ve started.',
    copy: 'It has where to stand, what to aim at and the throw itself. Once the round is going it suggests the next grenade, and I can ask it for one out loud. Whether anti-cheat and FACEIT’s rules allow it is an open question.',
    alt: 'The tablet: “Window smoke”, an instant smoke from T spawn 2. A large picture of where to aim, with “Jump throw, hold W as you jump” under it. Beside it, where to stand, the throw filling the window with smoke, and a small map with its line drawn across.',
  },
  modelAlt: 'A model of the map Mirage with its roof off, and 219 grenades drawn as curves from where they are thrown to where they land.',
  aimAlt: 'What you aim at: a street of sandstone and red plaster, with the crosshair above it.',
  credit: 'Match data: CS2 S-Tier Demos. Game and maps © Valve',
});
