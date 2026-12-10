import { test, expect } from '../fixtures/base.fixture';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Compliance (WCAG 2.1 AA)', () => {
  test('quote calculator and results view have zero critical or serious violations', async ({
    page,
    quotePage,
  }) => {
    await quotePage.goto();
    await quotePage.searchQuotes('DE-BE', 'basic', '12');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const severeViolations = accessibilityScanResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );

    expect(severeViolations).toEqual([]);
  });
});
