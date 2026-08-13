// Razorpay checkout helper — server-side order creation + signature verification

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill?: { name?: string; email?: string };
  theme?: { color: string };
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: { ondismiss?: () => void };
}

interface RazorpayInstance {
  open: () => void;
}

let scriptLoaded = false;
let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (scriptLoaded) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      scriptLoaded = true;
      resolve();
    };
    script.onerror = () => reject(new Error('Failed to load Razorpay. Check your internet connection.'));
    document.body.appendChild(script);
  });
  return scriptPromise;
}

const ORDER_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/razorpay-order`;
const VERIFY_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/razorpay-verify`;

function authHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
  };
}

export interface PaymentResult {
  paymentId: string;
  orderId: string;
  planId: string;
}

export async function startRazorpayCheckout(opts: {
  planId: string;
  planName: string;
  description: string;
  userName?: string;
  userEmail?: string;
  onSuccess: (result: PaymentResult) => void;
  onDismiss?: () => void;
}): Promise<void> {
  // 1. Create order on the server
  const orderRes = await fetch(ORDER_URL, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ planId: opts.planId }),
  });

  if (!orderRes.ok) {
    const errData = await orderRes.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to start payment. Please try again.');
  }

  const order = await orderRes.json();

  // 2. Load Razorpay checkout script
  await loadScript();
  if (!window.Razorpay) {
    throw new Error('Razorpay failed to load. Please try again.');
  }

  // 3. Open Razorpay checkout with the server-created order
  const rzp = new window.Razorpay({
    key: order.keyId,
    order_id: order.orderId,
    amount: order.amount,
    currency: order.currency,
    name: 'LinguaWork',
    description: opts.description,
    prefill: { name: opts.userName, email: opts.userEmail },
    theme: { color: '#38bdf8' },
    handler: async (response) => {
      // 4. Verify payment signature on the server
      try {
        const verifyRes = await fetch(VERIFY_URL, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            planId: opts.planId,
            amountInr: order.amount / 100,
          }),
        });

        if (!verifyRes.ok) {
          const errData = await verifyRes.json().catch(() => ({}));
          throw new Error(errData.error || 'Payment verification failed.');
        }

        const verified = await verifyRes.json();
        opts.onSuccess({
          paymentId: verified.razorpayPaymentId,
          orderId: verified.razorpayOrderId,
          planId: verified.planId,
        });
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Payment verification failed.';
        throw new Error(msg);
      }
    },
    modal: {
      ondismiss: () => {
        opts.onDismiss?.();
      },
    },
  });
  rzp.open();
}
