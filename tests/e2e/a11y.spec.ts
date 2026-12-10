import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Automated accessibility checks (WCAG 2.2 A/AA rules axe can test). Fails on any violation.
const PAGES = ['/', '/coffee', '/food', '/products', '/logistics', '/quality', '/company', '/faq', '/contact', '/products/green-coffee-washed'];

for (const path of PAGES) {
  test(`${path} passes axe`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); // check the final state, not mid-animation
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const report = results.violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n  ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('\n  ')}`);
    expect(report, report.join('\n')).toEqual([]);
  });
}
