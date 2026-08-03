// Retrieves the COD-verification OTP after it has been triggered on the checkout page.
// Not implemented yet: next step is a Telegram bot that reads the SMS OTP and hands it
// back to this function (e.g. via a small HTTP callback or polling a message queue).
async function waitForOtp() {
  throw new Error('waitForOtp() not implemented yet — Telegram OTP relay is the next step');
}

module.exports = { waitForOtp };
