import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PATTERNS, localPatterns, scan } from '../lib/denylist.mjs';
import { open } from '../lib/page.mjs';

/** Attributes a reader can hear or hover. */
const SPOKEN = ['alt', 'title', 'aria-label', 'aria-description', 'content'];

/**
 * No client, colleague, hostname or ticket key in anything the page says. The shapes are in
 * denylist.mjs; the author's own list of names is denylist.local.txt, which is never committed.
 */
export const check = {
  name: 'unpublishable',
  title: 'the page says nothing that must not be published',

  async run({ browser, origin, repoRoot }) {
    let local = [];
    try {
      local = localPatterns(readFileSync(join(repoRoot, 'scripts', 'checks', 'lib', 'denylist.local.txt'), 'utf8'));
    } catch {
      // Only the author's machine has it.
    }
    const { context, page } = await open(browser, origin);
    try {
      const said = await page.evaluate((spoken) => {
        const lines = [];
        for (const element of document.querySelectorAll('*')) {
          for (const name of spoken) if (element.getAttribute(name)) lines.push(element.getAttribute(name));
        }
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let node = walk.nextNode(); node; node = walk.nextNode()) {
          if (/^(SCRIPT|STYLE)$/.test(node.parentElement?.tagName ?? '')) continue;
          const line = (node.nodeValue ?? '').replace(/\s+/g, ' ').trim();
          if (line) lines.push(line);
        }
        return lines;
      }, SPOKEN);
      if (said.length < 20) return [`only ${said.length} lines were read, so nothing was checked`];
      const text = said.join('\n');
      return scan(text, [...PATTERNS, ...local]).map(
        (hit) => `the page says "${hit.match}": ${hit.why} [${hit.name}]\n              in: ${quote(lineAt(text, hit.at))}`,
      );
    } finally {
      await context.close();
    }
  },
};

function lineAt(haystack, at) {
  const start = haystack.lastIndexOf('\n', at) + 1;
  const end = haystack.indexOf('\n', at);
  return haystack.slice(start, end === -1 ? undefined : end);
}

function quote(line) {
  return `"${line.length > 90 ? `${line.slice(0, 90)}…` : line}"`;
}
