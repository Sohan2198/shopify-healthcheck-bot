# Shopify Health Check Bot

Daily Playwright automation that walks the real checkout flow on
https://hairdramacompany.com/ (browse → add to cart → checkout → COD →
mobile-number/OTP verification), to catch checkout regressions early.

## Current status

Implemented up through triggering the COD OTP SMS. OTP retrieval (via a
Telegram bot relay) and the remaining steps (entering the OTP, filling
address on first use, selecting Cash on Delivery, placing the order) are
not built yet — `src/otp.js` is a stub that intentionally throws until that
piece exists.

## Why headed, not headless

The store's bot-protection ("Your connection needs to be verified") blocks
headless Chromium outright — it never clears, regardless of wait time. A
real (headed) browser clears it automatically after ~10-15s. Since GitHub's
Linux runners have no display, the workflow runs the script under `xvfb`
(a virtual framebuffer) with `HEADLESS=false`, so Chromium renders for real
and passes the check.

## Local run

```
npm install
npx playwright install chromium
CUSTOMER_PHONE=9999999999 npm run flow
```

## Configuration (env vars / GitHub Actions secrets & variables)

| Var | Where | Notes |
|---|---|---|
| `CUSTOMER_PHONE` | secret | required, 10-digit mobile that receives the OTP |
| `CUSTOMER_ADDRESS1` / `CUSTOMER_ADDRESS2` | secret | first-time checkout address |
| `CUSTOMER_FIRST_NAME` / `CUSTOMER_LAST_NAME` | variable | defaults to "Health Check" |
| `CUSTOMER_EMAIL` | variable | defaults to `tester@tech.com` |
| `CUSTOMER_CITY` / `CUSTOMER_PROVINCE` / `CUSTOMER_ZIP` | variable | |
| `TARGET_URL` | variable | defaults to the live store |
| `PRODUCT_URLS` | variable | comma-separated fallback product paths |

## Schedule

`.github/workflows/daily-checkout.yml` runs on a daily cron plus manual
`workflow_dispatch`. Since every run currently triggers a real OTP SMS and
then stops (by design, until the Telegram relay exists), consider leaving
the cron disabled and only running it manually until that piece is ready.
