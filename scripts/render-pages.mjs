/**
 * Renders page components to plain HTML at build time.
 *
 * The site is client-rendered, so a crawler that does not run JavaScript only
 * sees what scripts/prerender.mjs writes. For articles that used to be an
 * outline and the FAQ: about 320 words of a 1,200-word post. This bundles the
 * same components the browser runs and returns their markup, so the static page
 * carries the whole text and there is still one copy of it, in the component.
 *
 * Four modules are replaced, because they are motion or <head> work rather than
 * content: PageTransition (portals to document.body), Reveal (starts at opacity
 * 0), SEO (the head comes from prerender.mjs) and FinalCTA (the same block on
 * every page).
 */
import { build } from 'esbuild';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const STUBS = {
  PageTransition: 'export default ({ children }) => children;',
  Reveal: 'export default ({ children }) => children;',
  SEO: 'export default () => null;',
  FinalCTA: 'export default () => null;',
};

const stubPlugin = {
  name: 'static-stubs',
  setup(b) {
    b.onResolve({ filter: /^\.{1,2}\/.*\/?(PageTransition|Reveal|SEO|FinalCTA)$/ }, (args) => ({
      path: args.path.split('/').pop(),
      namespace: 'static-stub',
    }));
    b.onLoad({ filter: /.*/, namespace: 'static-stub' }, (args) => ({
      contents: STUBS[args.path],
      loader: 'js',
    }));
  },
};

/** Drops what only the browser needs: classes, inline styles, icons, decoration. */
const clean = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<span[^>]*><\/span>/g, '')
    .replace(/\s(?:class|style|aria-hidden|tabindex)="[^"]*"/g, '')
    .replace(/<\/?(?:div|section|article|header|span)(?:\s[^>]*)?>/g, ' ')
    // Whitespace means something inside <pre>, and nowhere else.
    .split(/(<pre>[\s\S]*?<\/pre>)/)
    .map((part) => (part.startsWith('<pre>') ? part : part.replace(/[\s\u00a0]+/g, ' ')))
    .join('')
    .trim();

/**
 * @param {string} root repo root
 * @param {{ path: string, file: string }[]} pages route path and component file
 * @returns {Promise<Map<string, string>>} route path -> HTML
 */
export const renderPages = async (root, pages) => {
  const outDir = join(root, 'node_modules', '.cache', 'render-pages');
  const outfile = join(outDir, `pages-${process.pid}-${Date.now()}.mjs`);
  mkdirSync(outDir, { recursive: true });

  const contents = [
    `import React from 'react';`,
    `import { renderToStaticMarkup } from 'react-dom/server';`,
    `import { MemoryRouter } from 'react-router-dom';`,
    `import { CurrencyProvider } from './lib/currency';`,
    ...pages.map((p, i) => `import P${i} from './${p.file.replace(/\.tsx$/, '')}';`),
    `const pages = [${pages.map((p, i) => `[${JSON.stringify(p.path)}, P${i}]`).join(', ')}];`,
    `export const html = pages.map(([path, Page]) => [path, renderToStaticMarkup(`,
    `  <MemoryRouter initialEntries={[path]}><CurrencyProvider initial="INR"><Page /></CurrencyProvider></MemoryRouter>)]);`,
  ].join('\n');

  try {
    await build({
      stdin: { contents, resolveDir: root, loader: 'tsx' },
      bundle: true,
      platform: 'node',
      format: 'esm',
      jsx: 'automatic',
      packages: 'external',
      outfile,
      logLevel: 'error',
      plugins: [stubPlugin],
    });
    const { html } = await import(pathToFileURL(outfile).href);
    return new Map(html.map(([path, markup]) => [path, clean(markup)]));
  } finally {
    rmSync(outfile, { force: true });
  }
};
