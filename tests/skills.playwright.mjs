// Run with Node's test runner against a preview built with the real pubspec snapshot.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const baseURL = process.env.PREVIEW_URL || 'http://127.0.0.1:4323/';
const names = ['flutter_bloc', 'hive', 'purchases_flutter', 'fl_chart', 'go_router', 'firebase_core'];

test('Skills shows all six packages and completes the install animation', async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  });
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
      try {
        await page.goto(baseURL);
        const skills = page.locator('#skills');
        await skills.scrollIntoViewIfNeeded();
        const rows = await skills.locator('.package-line').allTextContents();
        assert.deepEqual(rows.map((row) => row.trim().split(':')[0]), names);
        assert.ok(rows.every((row) => /:\s*\^\d+\.\d+\.\d+/.test(row)));
        if (width === 1440) {
          await page.waitForFunction(() => document.querySelector('[data-editor-played]'));
        }
        const result = skills.locator('[data-editor-result]');
        await result.waitFor({ state: 'visible' });
        await page.waitForFunction(() => {
          const element = document.querySelector('[data-editor-result]');
          return element && getComputedStyle(element).opacity === '1' &&
            !element.closest('[data-skills-layout]').getAnimations({ subtree: true }).length;
        });
        assert.match(await result.innerText(), /Got dependencies!/);
        if (process.env.SKILLS_SCREENSHOTS) {
          await skills.screenshot({ path: `${process.env.SKILLS_SCREENSHOTS}/skills-${width}.png` });
        }
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});
