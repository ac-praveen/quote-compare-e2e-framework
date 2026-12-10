import { test, expect } from '../fixtures/base.fixture';

test.describe('Upstream Provider Resilience', () => {
  test('displays fallback banner and serves cached tariffs when provider rate feed returns 503', async ({
    page,
    quotePage,
  }) => {
    await page.route('**/api/providers/rates', async (route) => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Upstream provider timeout' }),
      });
    });

    await quotePage.goto();
    await quotePage.searchQuotes('DE-HE', 'standard', '12');

    await expect(quotePage.fallbackBanner).toBeVisible();
    await expect(page.getByTestId('quote-card-prov-aegis')).toBeVisible();
  });
});
