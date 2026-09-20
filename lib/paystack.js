const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;
const BASE = 'https://api.paystack.co';

const paystackFetch = (path, options = {}) =>
  fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  }).then(r => r.json());

export const initializePayment = ({ email, amount, metadata, callback_url }) =>
  paystackFetch('/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify({
      email,
      amount: amount * 100, // Paystack uses kobo (100 kobo = ₦1)
      currency: 'NGN',
      metadata,
      callback_url,
    }),
  });

export const verifyPayment = (reference) =>
  paystackFetch(`/transaction/verify/${reference}`);
