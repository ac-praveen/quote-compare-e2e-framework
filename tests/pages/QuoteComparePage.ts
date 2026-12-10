import { Page, Locator, expect } from '@playwright/test';

export class QuoteComparePage {
  readonly regionSelect: Locator;
  readonly tierSelect: Locator;
  readonly monthsSelect: Locator;
  readonly compareBtn: Locator;
  readonly resultsSection: Locator;
  readonly fallbackBanner: Locator;
  readonly customerEmailInput: Locator;
  readonly confirmBookingBtn: Locator;
  readonly orderIdText: Locator;
  readonly orderStatusText: Locator;
  readonly authStatusBadge: Locator;

  constructor(private page: Page) {
    this.regionSelect = page.getByTestId('region-select');
    this.tierSelect = page.getByTestId('tier-select');
    this.monthsSelect = page.getByTestId('months-select');
    this.compareBtn = page.getByTestId('compare-btn');
    this.resultsSection = page.getByTestId('results-section');
    this.fallbackBanner = page.getByTestId('fallback-banner');
    this.customerEmailInput = page.getByTestId('customer-email');
    this.confirmBookingBtn = page.getByTestId('confirm-booking-btn');
    this.orderIdText = page.getByTestId('order-id');
    this.orderStatusText = page.getByTestId('order-status');
    this.authStatusBadge = page.getByTestId('auth-status');
  }

  async goto() {
    await this.page.goto('/');
  }

  async searchQuotes(
    region: 'DE-HE' | 'DE-BY' | 'DE-BE',
    tier: 'basic' | 'standard' | 'premium',
    months: '12' | '24'
  ) {
    await this.regionSelect.selectOption(region);
    await this.tierSelect.selectOption(tier);
    await this.monthsSelect.selectOption(months);
    await this.compareBtn.click();
    await expect(this.resultsSection).toBeVisible();
  }

  async selectProvider(providerId: string) {
    await this.page.getByTestId(`select-${providerId}`).click();
  }

  async completeCheckout(email?: string): Promise<string> {
    if (email) {
      await this.customerEmailInput.fill(email);
    }
    await this.confirmBookingBtn.click();
    await expect(this.orderStatusText).toHaveText('CONFIRMED');
    return (await this.orderIdText.textContent())!.trim();
  }
}
