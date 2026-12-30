#!/usr/bin/env node
/**
 * The boundaries in the source that a type cannot hold.
 *
 *  - A Section is a folder with one component, its Content and its Tokens, and it
 *    imports its own folder and src/kernel/ and nothing else.
 *  - A Section's styles stay its own: no global rules, and no Token without its name on.
 *  - src/overrides.css is exactly what the Editor would have written.
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseOverrides } from './editor/lib/overrides.mjs';
import { importsIn } from './imports.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const sectionsDir = join(root, 'src', 'sections');
const failures = [];
const fail = (file, message) =>
  failures.push(`${relative(root, file).replace(/\\/g, '/')}: ${message}`);
const withoutComments = (source) =>
  source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^\s*\/\/.*$/gm, ' ');

const sections = readdirSync(sectionsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
if (sections.length === 0) fail(sectionsDir, 'no Sections found');

for (const section of sections) {
  const dir = join(sectionsDir, section);
  const files = readdirSync(dir);
  for (const required of ['content.ts', 'tokens.css']) {
    if (!files.includes(required)) fail(join(dir, required), 'missing, and every Section holds one');
  }
  const components = files.filter((name) => name.endsWith('.astro')).length;
  if (components !== 1) fail(dir, `expected one .astro component, found ${components}`);

  for (const name of files.filter((one) => /\.(astro|ts|css)$/.test(one))) {
    const file = join(dir, name);
    const source = readFileSync(file, 'utf8');
    const code = withoutComments(source);
    if (/\bis:global\b|:global\s*\(/.test(code)) fail(file, 'writes a global rule');
    for (const specifier of importsIn(file, source)) {
      if (!/^(?:\.\/|\.\.\/\.\.\/kernel\/|astro(?:\/|$))/.test(specifier)) {
        fail(file, `imports "${specifier}": a Section reads its own folder and src/kernel/ only`);
      }
    }
    if (name !== 'tokens.css') continue;
    for (const [, property] of code.matchAll(/(?:^|[;{])\s*([a-z-]+)\s*:/g)) {
      if (!property.startsWith(`--${section}-`)) {
        fail(file, `"${property}" is not one of this Section's Tokens, which begin --${section}-`);
      }
    }
  }
}

const overrides = join(root, 'src', 'overrides.css');
if (!existsSync(overrides)) fail(overrides, 'missing, and the Shell imports it');
else {
  try {
    const records = parseOverrides(readFileSync(overrides, 'utf8'));
    if (records.length > 0) {
      console.log(`check-source: ${records.length} Override(s) are waiting to be folded in.`);
    }
  } catch (error) {
    fail(overrides, `${error.message}. The Editor writes every byte of this file`);
  }
}

if (failures.length > 0) {
  console.error('check-source: the source boundaries are broken.\n');
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`check-source: ${sections.length} Sections pass.`);
