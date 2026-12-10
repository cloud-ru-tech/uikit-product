import { expect, test } from '../../../playwright/fixtures';

for (const story of ['guest-details-with-history', 'user-details-with-history']) {
  test(`${story}: счётчик целиком виден у правого края шапки`, async ({ gotoStory, page }) => {
    await gotoStory({ category: 'site', name: 'header', story, props: { counter: 12 } });

    const profileButton = page.getByRole('button', { name: 'Меню пользователя' });
    await expect(profileButton.getByText('12', { exact: true })).toBeInViewport({ ratio: 1 });
  });
}
