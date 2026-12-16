import { expect, test } from '../../../playwright/fixtures';
import { getStorybookUrl } from '../../../playwright/utils';

const layouts = [
  { layoutType: 'desktop', width: 1440 },
  { layoutType: 'desktopSmall', width: 1024 },
  { layoutType: 'tablet', width: 820 },
  { layoutType: 'mobile', width: 390 },
];

function rect(element: Element) {
  const { top, right, bottom, left } = element.getBoundingClientRect();

  return { top, right, bottom, left };
}

for (const hero of ['main', 'event']) {
  const story = { category: 'site', name: `hero-hero-${hero}`, story: 'with-page-action' };

  for (const { layoutType, width } of layouts) {
    test(`hero ${hero}: положение закладки на ${layoutType}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(getStorybookUrl({ ...story, props: { layoutType } }));

      const action = page.getByRole('button', { name: 'Добавить в закладки' });
      const illustration = page.getByAltText('hero_img');
      const neighbour =
        hero === 'main' && layoutType === 'mobile'
          ? page.getByText('Бесплатный старт', { exact: true }).first()
          : page.getByTestId(`hero-${hero}__breadcrumbs`);

      await expect(action).toBeVisible();
      await expect(neighbour).toBeVisible();
      await expect(illustration).toHaveJSProperty('complete', true);
      await page.evaluate(() => document.fonts.ready);

      const button = await action.evaluate(rect);
      const adjacent = await neighbour.evaluate(rect);
      const image = await illustration.evaluate(rect);
      const heading = await page.getByRole('heading', { level: 1 }).evaluate(rect);

      expect(button.left).toBeGreaterThanOrEqual(adjacent.right);
      expect(button.bottom).toBeGreaterThan(adjacent.top);
      expect(adjacent.bottom).toBeGreaterThan(button.top);
      expect(button.bottom).toBeLessThanOrEqual(heading.top);

      if (layoutType === 'desktop' || layoutType === 'desktopSmall') {
        expect(image.left - button.right).toBeCloseTo(24, 3);
      } else {
        const content = await page.locator('[data-with-page-action]').evaluate(rect);

        expect(button.right).toBeCloseTo(content.right, 3);
        expect(image.top).toBeGreaterThanOrEqual(heading.bottom);
      }
    });
  }

  test(`hero ${hero}: без иллюстрации закладка остаётся у края текста`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(getStorybookUrl({ ...story, props: { layoutType: 'desktop', image: undefined } }));

    const button = await page.getByRole('button', { name: 'Добавить в закладки' }).evaluate(rect);
    const heading = await page.getByRole('heading', { level: 1 }).evaluate(rect);

    await expect(page.locator('img[alt="hero_img"][src]')).toHaveCount(0);
    expect(button.right).toBeCloseTo(heading.right, 1);
  });
}
