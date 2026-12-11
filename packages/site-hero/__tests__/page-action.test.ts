import { expect, test } from '../../../playwright/fixtures';
import { getStorybookUrl } from '../../../playwright/utils';

for (const layoutType of ['desktop', 'mobile']) {
  test(`hero main: действие рядом с ${layoutType === 'desktop' ? 'крошками' : 'тегами'}`, async ({ page }) => {
    await page.setViewportSize({ width: layoutType === 'desktop' ? 1440 : 390, height: 900 });
    await page.goto(
      getStorybookUrl({ category: 'site', name: 'hero-hero-main', story: 'with-page-action', props: { layoutType } }),
    );

    const button = page.getByRole('button', { name: 'Добавить в закладки' });
    const neighbour =
      layoutType === 'desktop'
        ? page.getByTestId('hero-main__breadcrumbs')
        : page.getByText('Бесплатный старт', { exact: true }).first();
    await expect(button).toBeVisible();
    const buttonBox = await button.boundingBox();
    const neighbourBox = await neighbour.boundingBox();
    if (!buttonBox || !neighbourBox) {
      throw new Error('Не удалось измерить элементы Hero');
    }
    if (layoutType === 'desktop') {
      const heading = await page.getByRole('heading', { level: 1 }).boundingBox();
      expect(heading && Math.abs(buttonBox.x + buttonBox.width - heading.x - heading.width)).toBeLessThanOrEqual(1);
    }

    expect(buttonBox.x).toBeGreaterThanOrEqual(neighbourBox.x + neighbourBox.width);
    expect(buttonBox.y + buttonBox.height).toBeGreaterThan(neighbourBox.y);
    expect(neighbourBox.y + neighbourBox.height).toBeGreaterThan(buttonBox.y);
  });
}

test('hero event: правый край закладки совпадает с правым краем текстовой колонки', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(getStorybookUrl({ category: 'site', name: 'hero-hero-event', story: 'with-page-action' }));

  const action = page.getByRole('button', { name: 'Добавить в закладки' });
  const title = page.getByRole('heading', { level: 1 });
  await expect(action).toBeVisible();
  await expect(title).toBeVisible();

  const right = (element: Element) => element.getBoundingClientRect().right;
  expect(Math.abs((await action.evaluate(right)) - (await title.evaluate(right)))).toBeLessThanOrEqual(1);
});
