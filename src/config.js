const TARGET_URL = process.env.TARGET_URL || 'https://hairdramacompany.com/';

const PRODUCT_URLS = (process.env.PRODUCT_URLS || '/products/mirror-parandi-with-tassel-gold')
  .split(',')
  .map(p => p.trim())
  .filter(Boolean);

const CUSTOMER = {
  firstName: process.env.CUSTOMER_FIRST_NAME || 'Health',
  lastName: process.env.CUSTOMER_LAST_NAME || 'Check',
  email: process.env.CUSTOMER_EMAIL || 'tester@tech.com',
  phone: process.env.CUSTOMER_PHONE || '',
  address1: process.env.CUSTOMER_ADDRESS1 || '',
  address2: process.env.CUSTOMER_ADDRESS2 || '',
  city: process.env.CUSTOMER_CITY || '',
  province: process.env.CUSTOMER_PROVINCE || '',
  zip: process.env.CUSTOMER_ZIP || '',
};

const HEADLESS = process.env.HEADLESS === 'true';
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || 'screenshots';

module.exports = { TARGET_URL, PRODUCT_URLS, CUSTOMER, HEADLESS, SCREENSHOT_DIR };
