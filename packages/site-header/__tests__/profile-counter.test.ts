import { expect, test } from '../../../playwright/fixtures';

for (const story of ['guest-details-with-history', 'user-details-with-history']) {
  test(`${story}: счётчик целиком виден у правого края шапки`, async ({ gotoStory, page }) => {
    await gotoStory({ category: 'site', name: 'header', story, props: { counter: 12 } });

    const profileButton = page.getByRole('button', { name: 'Меню пользователя' });
    await expect(profileButton.getByText('12', { exact: true })).toBeInViewport({ ratio: 1 });
  });
}

test('гость может открыть пустое меню с клавиатуры', async ({ gotoStory, page }) => {
  await gotoStory({ category: 'site', name: 'header', story: 'guest-with-empty-menu' });
  const profile = page.getByRole('button', { name: 'Меню пользователя' });
  await profile.focus();
  await profile.press('Enter');
  const message = page.getByText('Закладок и заявок пока нет');
  await expect(message).toBeVisible();
  const popup = page.locator('[data-placement]').filter({ has: message });
  const contentHeight = await message.evaluate(element => element.getBoundingClientRect().height);
  await expect(popup).toHaveCSS('width', '256px');
  await expect(popup).toHaveCSS('height', `${contentHeight + 8}px`);
});

test('пустое меню профиля сохраняет имя и выход, гостю доступна ссылка под списком', async ({ gotoStory, page }) => {
  await gotoStory({ category: 'site', name: 'header', story: 'profile-with-empty-menu' });
  await page.getByRole('button', { name: 'Меню пользователя' }).click();
  await expect(page.getByText('Иван1 Иванов1')).toBeVisible();
  await expect(page.getByText('Закладок и заявок пока нет')).toBeVisible();
  await expect(page.getByText('Выйти из аккаунта')).toBeVisible();

  await gotoStory({ category: 'site', name: 'header', story: 'guest-details-with-history' });
  await page.getByRole('button', { name: 'Меню пользователя' }).click();
  await expect(page.getByText('Закладки', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Войдите в аккаунт' })).toBeVisible();
});
