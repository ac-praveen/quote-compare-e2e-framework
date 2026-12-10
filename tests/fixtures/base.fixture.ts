import { test as base, Page } from '@playwright/test';
import { QuoteApiClient } from '../api/api.client';
import { QuoteComparePage } from '../pages/QuoteComparePage';

type CustomFixtures = {
  apiClient: QuoteApiClient;
  quotePage: QuoteComparePage;
  authenticatedPage: Page;
};

export const test = base.extend<CustomFixtures>({
  apiClient: async ({ request }, use) => {
    await use(new QuoteApiClient(request));
  },

  quotePage: async ({ page }, use) => {
    await use(new QuoteComparePage(page));
  },

  authenticatedPage: async ({ page, apiClient }, use) => {
    const email = 'lead.qa@acpk.in';
    const token = await apiClient.login(email, 'SecurePass123');

    await page.addInitScript(
      ({ authToken, userEmail }) => {
        localStorage.setItem('auth_token', authToken);
        localStorage.setItem('user_email', userEmail);
      },
      { authToken: token, userEmail: email }
    );

    await page.goto('/');
    await use(page);
  },
});

export { expect } from '@playwright/test';
