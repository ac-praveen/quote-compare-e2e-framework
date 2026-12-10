# QuoteCompare — Containerized E2E, API & Accessibility Automation Framework

Production-grade **Playwright + TypeScript** quality engineering framework validating a multi-tier **Quote Comparison & Booking Platform** (Python FastAPI + Nginx Frontend) orchestrated via Docker Compose and GitHub Actions.

## Architecture Overview

```mermaid
flowchart LR
    subgraph CI["GitHub Actions Matrix (Chromium & WebKit Shards)"]
        PW["Playwright Test Runner<br/>(TypeScript POM + Fixtures)"]
        AXE["@axe-core/playwright<br/>(WCAG 2.1 AA Gate)"]
    end

    subgraph Stack["Ephemeral Docker Compose Environment"]
        FE["Frontend Portal<br/>(Nginx :3000)"]
        BE["QuoteCompare API<br/>(FastAPI :8000)"]
    end

    PW -- "1. Seed JWT via API" --> BE
    PW -- "2. Drive UI & Inject 503 Chaos" --> FE
    FE -- "REST /api/quotes & /api/orders" --> BE
    PW -- "3. Assert Order & Webhook State" --> BE
    AXE -- "4. DOM Accessibility Audit" --> FE
    PW -- "5. Publish Sharded Results" --> ALLURE["Allure Report (GitHub Pages)"]
```

## Key Engineering Highlights

* **Hybrid API + UI State Seeding (`tests/fixtures/base.fixture.ts`):** Authenticates via `/api/auth/login` and injects session tokens into `localStorage` before page navigation, eliminating slow UI login steps while verifying backend order and webhook persistence (`/api/orders/{id}`).
* **Deterministic Network Fault Injection (`tests/e2e/network-resilience.spec.ts`):** Intercepts upstream provider tariff feeds (`**/api/providers/rates`) with HTTP `503` responses to validate graceful degradation and fallback tariff rendering.
* **Shift-Left Accessibility Gate (`tests/accessibility/a11y-audit.spec.ts`):** Integrates `@axe-core/playwright` into automated runs to fail builds on critical or serious WCAG 2.1 Level A/AA violations.
* **Sharded Multi-Browser CI/CD (`.github/workflows/e2e-pipeline.yml`):** Spins up ephemeral Docker containers in GitHub Actions, distributes execution across parallel Chromium and WebKit shards, preserves Playwright traces on failure, and publishes consolidated Allure reports to GitHub Pages.

## Local Execution

```bash
# 1. Start the containerized target application
docker compose up -d --build

# 2. Install framework dependencies and browsers
npm ci
npx playwright install chromium webkit

# 3. Execute the full test suite
npx playwright test

# 4. Inspect the HTML report
npx playwright show-report
```
