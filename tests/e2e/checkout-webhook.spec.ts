import { test, expect } from '../fixtures/base.fixture';
import { QuoteComparePage } from '../pages/QuoteComparePage';

test.describe('End-to-End Quote Comparison & Booking', () => {
  test('authenticated user compares tariffs, books plan, and triggers backend webhook', async ({
    authenticatedPage,
    apiClient,
  }) => {
    const quotePage = new QuoteComparePage(authenticatedPage);

    await expect(quotePage.authStatusBadge).toContainText('Authenticated: lead.qa@acpk.in');

    await quotePage.searchQuotes('DE-BY', 'premium', '24');
    await quotePage.selectProvider('prov-nordstern');

    const orderId = await quotePage.completeCheckout();
    expect(orderId).toMatch(/^ORD-[A-Z0-9]{8}$/);

    const backendOrder = await apiClient.getOrder(orderId);
    expect(backendOrder.status).toBe('CONFIRMED');
    expect(backendOrder.webhook_dispatched).toBe(true);
    expect(backendOrder.authenticated_session).toBe(true);
    expect(backendOrder.provider_id).toBe('prov-nordstern');
  });
});
