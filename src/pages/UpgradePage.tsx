import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Sparkles, Building2, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import { startRazorpayCheckout } from '@/lib/razorpay';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

interface Plan {
  id: string;
  name: string;
  priceInr: number;
  priceLabel: string;
  period: string;
  icon: typeof Sparkles;
  features: string[];
  featured?: boolean;
  badge?: string;
}

const plans: Plan[] = [
  {
    id: 'individual',
    name: 'Individual',
    priceInr: 499,
    priceLabel: '₹499',
    period: '/month',
    icon: Sparkles,
    features: [
      'All 7 industry pathways',
      'Unlimited simulations',
      'Full vocabulary trainer',
      'Downloadable credentials',
      'AI Mentor, unlimited chats',
    ],
  },
  {
    id: 'workforce',
    name: 'Workforce Agency',
    priceInr: 14999,
    priceLabel: '₹14,999',
    period: '/mo (up to 50 seats)',
    icon: Building2,
    featured: true,
    badge: 'For organizations',
    features: [
      'Everything in Individual',
      'Up to 50 learner seats',
      'Progress dashboard for staff',
      'Custom industry pathways',
      'Priority support',
      'Sponsorship branding',
    ],
  },
];

export default function UpgradePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleCheckout = async (plan: Plan) => {
    setError('');
    setProcessing(plan.id);
    try {
      await startRazorpayCheckout({
        planId: plan.id,
        planName: plan.name,
        description: `${plan.name} plan — ${plan.priceLabel}${plan.period}`,
        userName: user?.email?.split('@')[0],
        userEmail: user?.email,
        onSuccess: async (result) => {
          // Record the subscription in the database
          if (user) {
            try {
              await supabase.from('subscriptions').insert({
                user_id: user.id,
                plan_id: result.planId,
                status: 'active',
                razorpay_payment_id: result.paymentId,
                razorpay_order_id: result.orderId,
                amount_inr: plan.priceInr,
              });
            } catch {
              // Payment succeeded — subscription record is secondary
            }
          }
          setProcessing(null);
          setSuccess(true);
          setTimeout(() => navigate('/dashboard'), 2000);
        },
        onDismiss: () => {
          setProcessing(null);
        },
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Payment failed. Please try again.';
      setError(msg);
      setProcessing(null);
    }
  };

  return (
    <>
      <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button>
      <div className="page-header">
        <div>
          <p className="section-kicker">Go further, faster</p>
          <h2>Unlock LinguaWork</h2>
        </div>
      </div>

      <p className="upgrade-intro">
        Free tier gives you one full pathway and previews of the rest. Upgrade for unlimited simulations, all industry tracks, and downloadable credentials.
      </p>

      {error && (
        <div className="sim-error" style={{ marginBottom: 16 }}>
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {success && (
        <motion.div
          className="payment-success"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <ShieldCheck size={32} style={{ color: '#22c55e' }} />
          <h3>Payment successful!</h3>
          <p>Your LinguaWork upgrade is now active. Redirecting to your dashboard…</p>
        </motion.div>
      )}

      <div className="pricing-grid">
        {plans.map((plan, i) => {
          const Icon = plan.icon;
          const isProcessing = processing === plan.id;
          return (
            <motion.div
              key={plan.id}
              className={`pricing-card ${plan.featured ? 'featured-plan' : ''}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.1 }}
            >
              {plan.badge && <div className="pricing-badge">{plan.badge}</div>}
              <div className="pricing-icon"><Icon size={24} /></div>
              <h3>{plan.name}</h3>
              <div className="pricing-price">
                {plan.priceLabel}<small>{plan.period}</small>
              </div>
              <ul>
                {plan.features.map((f) => (
                  <li key={f}><Check size={15} /> {f}</li>
                ))}
              </ul>
              <button
                className={`pricing-cta ${plan.featured ? 'featured' : ''}`}
                onClick={() => handleCheckout(plan)}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <><Loader2 size={16} className="spin" /> Processing…</>
                ) : (
                  `Pay ${plan.priceLabel}${plan.period}`
                )}
              </button>
            </motion.div>
          );
        })}
      </div>

      <div className="upgrade-note">
        <ShieldCheck size={14} /> Secured by Razorpay. Payments are processed in INR.
      </div>
    </>
  );
}
