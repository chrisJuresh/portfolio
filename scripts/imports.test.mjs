import assert from 'node:assert/strict';
import { test } from 'node:test';
import { importsIn } from './imports.mjs';

test('copy broken across two strings after the word "from" is not an import', () => {
  const content = [
    "import { z } from 'astro/zod';",
    'export const content = {',
    "  text: 'A clip is cut from ' +",
    "    'the recording, and a map from ' + \"London\",",
    '};',
  ].join('\n');
  assert.deepEqual(importsIn('content.ts', content), ['astro/zod']);
});

test('an import quoted inside a string, a template or a comment is not one', () => {
  const source = [
    "// import a from '../other/a'",
    "/* export * from '../other/b' */",
    'const shown = `import c from "../other/c"`;',
    "const said = \"import '../other/d'\";",
  ].join('\n');
  assert.deepEqual(importsIn('a.ts', source), []);
});

test('every form that really imports is found', () => {
  const source = [
    "import './side-effect';",
    "import a, { b } from './default';",
    "import type { T } from './types';",
    'import {',
    '  c,',
    '} from',
    "  './broken-across-lines';",
    "export { d } from './re-export';",
    "export * from './star';",
    "const lazy = () => import('./lazy');",
    "type E = import('./import-type').E;",
  ].join('\n');
  assert.deepEqual(importsIn('a.ts', source), [
    './side-effect',
    './default',
    './types',
    './broken-across-lines',
    './re-export',
    './star',
    './lazy',
    './import-type',
  ]);
});

test('a component is read in its frontmatter, its scripts and its styles, and not its prose', () => {
  const component = [
    '---',
    "import { content } from './content';",
    '---',
    '<p>Taken from "somewhere" and from \'elsewhere\'.</p>',
    "<script>import { mount } from './timeline';</script>",
    "<style>/* @import './no.css'; */ @import './yes.css'; .a { color: red; }</style>",
  ].join('\n');
  assert.deepEqual(importsIn('A.astro', component), ['./content', './timeline', './yes.css']);
});

test('a stylesheet imports through either spelling of @import', () => {
  const css = "@import './a.css';\n@import url('../b.css') screen;\n@import url(c.css);\n";
  assert.deepEqual(importsIn('a.css', css), ['./a.css', '../b.css', 'c.css']);
});
