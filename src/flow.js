const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { TARGET_URL, CUSTOMER, HEADLESS, SCREENSHOT_DIR } = require('./config');
const { waitForOtp } = require('./otp');

const BOT_CHECK_PHRASE = 'connection needs to be verified';

function shot(page, name) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  return page.screenshot({ path: path.join(SCREENSHOT_DIR, `${name}.png`), fullPage: false });
}

async function waitForBotCheckToClear(page, maxMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    const text = await page.evaluate(() => document.body.innerText.slice(0, 200)).catch(() => '');
    if (!text.toLowerCase().includes(BOT_CHECK_PHRASE)) return true;
    await page.waitForTimeout(2000);
  }
  return false;
}

async function humanScroll(page, times = 4) {
  for (let i = 0; i < times; i++) {
    await page.mouse.wheel(0, 400 + Math.random() * 400);
    await page.waitForTimeout(700 + Math.random() * 900);
  }
}

async function goToRandomProduct(page) {
  const links = await page.$$eval('a[href^="/products/"]', els =>
    [...new Set(els.map(e => e.getAttribute('href')))]
  );
  if (!links.length) throw new Error('No product links found on homepage');
  const pick = links[Math.floor(Math.random() * links.length)];
  await page.goto(new URL(pick, TARGET_URL).toString(), { waitUntil: 'domcontentloaded', timeout: 60000 });
}

async function addFirstVariantToCart(page) {
  const addBtn = page.locator('form[action="/cart/add"] button[name="add"]').first();
  await addBtn.waitFor({ state: 'visible', timeout: 20000 });
  await addBtn.click();
}

async function proceedToCheckout(page) {
  const checkoutBtn = page.locator('button[name="checkout"]').first();
  await checkoutBtn.waitFor({ state: 'visible', timeout: 20000 });
  await checkoutBtn.click();
}

async function submitMobileNumber(page, phone) {
  const phoneInput = page
    .locator('input[type="tel"], input[name*="phone" i], input[placeholder*="mobile" i]')
    .first();
  await phoneInput.waitFor({ state: 'visible', timeout: 20000 });
  await phoneInput.fill(phone);
  const nextBtn = page.locator('button:has-text("Next"), button:has-text("Continue")').first();
  await nextBtn.click();
}

async function run() {
  if (!CUSTOMER.phone) {
    throw new Error('CUSTOMER_PHONE env var is required (10-digit mobile number for COD OTP)');
  }

  const browser = await chromium.launch({ headless: HEADLESS, slowMo: 50 });
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'en-IN' });
  const page = await context.newPage();

  try {
    await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    if (!(await waitForBotCheckToClear(page))) throw new Error('Bot-check did not clear on homepage');
    await humanScroll(page, 3);

    await goToRandomProduct(page);
    if (!(await waitForBotCheckToClear(page))) throw new Error('Bot-check did not clear on product page');
    await humanScroll(page, 2);
    await shot(page, '01-product');

    await addFirstVariantToCart(page);
    await page.waitForTimeout(2000);
    await shot(page, '02-cart-drawer');

    await proceedToCheckout(page);
    await page.waitForTimeout(3000);
    if (!(await waitForBotCheckToClear(page))) throw new Error('Bot-check did not clear on checkout step');
    await shot(page, '03-checkout-step');

    await submitMobileNumber(page, CUSTOMER.phone);
    await page.waitForTimeout(3000);
    await shot(page, '04-otp-requested');

    console.log('OTP requested via SMS to configured phone number.');
    await waitForOtp(); // throws until the Telegram relay is built — expected stop point for now
  } finally {
    await browser.close();
  }
}

module.exports = { run };

if (require.main === module) {
  run().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
