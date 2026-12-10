# quote-compare-e2e-framework
Enterprise Playwright + TypeScript test automation framework featuring hybrid API/UI execution, network chaos mocking, WCAG audits, and CI/CD Allure reporting.

QuoteCompare E2E Automation Framework (Playwright • TypeScript • Docker • GitHub Actions)

A production-grade test architecture demonstrating scalable end-to-end quality engineering for dynamic pricing and checkout platforms.

Hybrid API + UI Execution: Bypasses repetitive UI login screens via direct REST authentication and localStorage state injection, cutting execution time and flakiness.

Resilience & Chaos Testing: Uses Playwright network interception (page.route) to simulate upstream provider outages and verify graceful UI degradation.

Full-Stack Verification: Cross-validates browser checkout flows directly against backend order persistence and webhook dispatch states.

Shift-Left Quality Gates: Integrates automated axe-core accessibility audits, trace/video capture on failure, and parallel CI execution with hosted Allure reporting.
