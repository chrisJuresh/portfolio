/**
 * The Throws, as the Section draws them.
 *
 * `design/opening-book/bake.mjs` writes every coordinate through the camera the Model was taken
 * with, so nothing here knows a game coordinate. This module pairs each Throw with its two
 * pictures and its clip, and says it the way the live tablet says it: what it is, where from, how.
 */
import type { ImageMetadata } from 'astro';
import baked from './assets/throws.json';

const pictures = import.meta.glob<ImageMetadata>('./assets/mirage-t-*.webp', {
  eager: true,
  import: 'default',
});
const clips = import.meta.glob<string>('./assets/mirage-t-*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** A competitive round's clock, which the tablet counts down and the data counts up. */
const ROUND = 115;

const clock = (at: number) => {
  const left = Math.max(0, Math.round(ROUND - at));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
};

const sentence = (words: string | null, drop: RegExp) => {
  if (!words) return '';
  const rest = words.replace(drop, '');
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

/** "Window smoke" is asked for as "smoke for window", and "B site" keeps its B. */
const place = (what: string, type: string) =>
  what.replace(new RegExp(` ${type}$`), '').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());

export const SIZE = { width: baked.size[0]!, height: baked.size[1]! };
export const GHOSTS = baked.ghosts;
export const ROUNDS = baked.rounds;

export const THROWS = baked.throws.map((one) => {
  const picture = pictures[`./assets/mirage-${one.key}.webp`];
  const clip = clips[`./assets/mirage-${one.key}.mp4`];
  const scene = pictures[`./assets/mirage-${one.key}-stand.webp`];
  if (!picture || !clip || !scene) throw new Error(`opening-book: ${one.key} is missing a picture or its clip`);
  // "Window smoke from T spawn 2", and "(1)" where several share a name: the number means
  // nothing away from the project's own list.
  const [what = one.name, from = ''] = one.name.replace(/ \(\d+\)$/, '').split(' from ');
  return {
    ...one,
    what,
    from,
    picture,
    scene,
    clip,
    tag: `Thrown in ${one.rounds.toLocaleString('en-GB')} rounds`,
    spoken: `${what}, from ${from}`,
    ask: `“Book, ${one.type} for ${place(what, one.type)}”`,
    clock: one.spawn === null ? clock(one.t) : 'Buy time',
    lead: one.spawn === null ? `From ${from}` : `Instant ${one.type} from your spawn, ${from}`,
    how: one.jump ? 'Jump throw' : one.crouch ? 'Crouch' : 'Left click',
    hold: one.air ? 'Hold W as you jump' : one.crouch ? 'Then left click' : one.jump ? '' : 'Standing still',
    stand: sentence(one.where, /^Stand /),
    look: sentence(one.aim, /^Aim (at )?/),
    at: one.stand as [number, number],
    lands: one.land as [number, number],
  };
});

export type Throw = (typeof THROWS)[number];
