/**
 * The photographs of the photo wall, which are in one encrypted file, wall.sealed: which they
 * are, how deep each one's stack is drawn, and a copy of each no larger than the clips draw it,
 * carrying the marks every photograph of the author's does (docs/agents/photographs.md).
 * Nothing about them is in the repository in any form that can be read.
 *
 *   node design/censor/wall.mjs --key    what opens it, for GitHub's WALL_KEY. Pipe it, never print it.
 *
 * That key is made from landing's and opens this file alone.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { derive, open, seal } from '../../api/_photos/keys.mjs';

const FILE = new URL('./wall.sealed', import.meta.url);
const MASTER = join(homedir(), 'Desktop/landing/private/key');

export const master = () => Buffer.from(readFileSync(MASTER, 'utf8').trim(), 'base64');

function key() {
  const given = process.env.WALL_KEY;
  if (!given && !existsSync(MASTER)) throw new Error('wall.sealed needs WALL_KEY');
  const it = given ? Buffer.from(given, 'base64') : derive(master(), 'wall');
  if (it.length !== 32) throw new Error('WALL_KEY must be 32 bytes in base64');
  return it;
}

/** @returns {{ s: string, deep: number, w: number, h: number, listed: object, picture: Buffer }[]} */
export function unseal() {
  const plain = open(key(), readFileSync(FILE));
  let at = 4 + plain.readUInt32BE(0);
  return JSON.parse(plain.subarray(4, at).toString('utf8')).map(({ bytes, ...one }) => ({ ...one, picture: plain.subarray(at, (at += bytes)) }));
}

export function reseal(wall) {
  const rows = Buffer.from(JSON.stringify(wall.map(({ picture, ...one }) => ({ ...one, bytes: picture.length }))));
  const length = Buffer.alloc(4);
  length.writeUInt32BE(rows.length);
  writeFileSync(FILE, seal(key(), Buffer.concat([length, rows, ...wall.map((one) => one.picture)])));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv.includes('--key')) throw new Error('only --key');
  process.stdout.write(key().toString('base64'));
}
