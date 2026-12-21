/**
 * Every module a source file really imports, for check-source.mjs to judge.
 *
 * Parsed and not matched. A Section's Content is English, English contains the
 * word "from", and a pattern looking for `from '…'` reads a sentence broken
 * across two string literals as an import and stops the build over it. The
 * TypeScript parser is already pinned here, and it knows a string from a
 * statement.
 *
 * It lives apart from check-source.mjs because that file runs its checks and
 * exits when it is loaded, so nothing in it can be tested.
 */

import ts from 'typescript';

/** The specifiers in one piece of TypeScript, in the order they are written. */
function fromScript(code) {
  /** @type {string[]} */
  const found = [];
  const source = ts.createSourceFile('source.ts', code, ts.ScriptTarget.Latest, false);

  /** @param {import('typescript').Node | undefined} node */
  const take = (node) => {
    if (node && ts.isStringLiteralLike(node)) found.push(node.text);
  };

  /** @param {import('typescript').Node} node */
  const visit = (node) => {
    // `import … from`, `import '…'`, and `export … from`.
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) take(node.moduleSpecifier);
    // `import('…')`, as a value and as a type.
    else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      take(node.arguments[0]);
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      take(node.argument.literal);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** `@import`, in either spelling. Comments come out first: they carry examples. */
function fromStyles(css) {
  return [
    ...css
      .replace(/\/\*[\s\S]*?\*\//g, ' ')
      .matchAll(/@import\s+(?:url\(\s*)?['"]?([^'")\s;]+)/g),
  ].map(([, specifier]) => specifier);
}

/**
 * @param {string} file    the path, read for its extension only
 * @param {string} source  the file's text
 * @returns {string[]}
 */
export function importsIn(file, source) {
  if (file.endsWith('.css')) return fromStyles(source);
  if (!file.endsWith('.astro')) return fromScript(source);

  // A component is three languages: its frontmatter, its scripts, its styles.
  // The markup between them imports nothing.
  const frontmatter = /^\s*---\r?\n([\s\S]*?)\r?\n---/.exec(source);
  const rest = frontmatter ? source.slice(frontmatter.index + frontmatter[0].length) : source;
  const blocks = (tag) =>
    [...rest.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map(([, body]) => body);

  return [
    ...(frontmatter ? fromScript(frontmatter[1]) : []),
    ...blocks('script').flatMap(fromScript),
    ...blocks('style').flatMap(fromStyles),
  ];
}
