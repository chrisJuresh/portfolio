import { PAGE, open } from '../lib/page.mjs';

/** Every place with a name has an address, and the address opens the page there. */
export const check = {
  name: 'deep-links',
  title: 'every Section has a deep link, and it opens the page at that Section',

  async run({ browser, origin }) {
    const first = await open(browser, origin);
    const ids = await first.page.evaluate(() => ['projects', ...[...document.querySelectorAll('[data-section]')].map((root) => root.id)]);
    await first.context.close();
    if (ids.length < 2 || ids.includes('')) return [`a Section on ${PAGE} has no id, so nothing can link to it`];

    const found = await Promise.all(
      ids.map(async (id) => {
        const path = `${PAGE}/${id}`;
        const answer = await fetch(origin + path);
        if (!answer.ok) return [`${path} answered ${answer.status}: vercel.json has no rewrite for it`];
        const { context, page } = await open(browser, origin, { path });
        try {
          const missed = await page.evaluate(async (wanted) => {
            await document.fonts.ready;
            await new Promise((next) => requestAnimationFrame(() => requestAnimationFrame(next)));
            const root = document.getElementById(wanted);
            const asked = Number.parseFloat(getComputedStyle(root).scrollMarginTop) || 0;
            const most = document.documentElement.scrollHeight - innerHeight;
            const at = Math.min(root.getBoundingClientRect().top + scrollY - asked, most);
            return Math.round(scrollY - at);
          }, id);
          return Math.abs(missed) > 2 ? [`${path} opened ${missed}px from #${id}`] : [];
        } finally {
          await context.close();
        }
      }),
    );
    return found.flat();
  },
};
