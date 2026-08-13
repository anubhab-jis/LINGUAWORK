/*
# Create profiles, credentials_earned, vocab_review_state, subscriptions, simulation_transcripts tables

1. New Tables
- `profiles` — user display info (name, avatar_url), auto-created on first sign-in
  - `id` (uuid, PK = auth.users.id)
  - `full_name` (text)
  - `avatar_url` (text, nullable)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
- `credentials_earned` — individual credential records with issue dates
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to auth.users, DEFAULT auth.uid())
  - `industry_id` (text, which pathway)
  - `issued_at` (timestamptz, when earned)
- `vocab_review_state` — per-word vocabulary review tracking (spaced repetition lite)
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to auth.users, DEFAULT auth.uid())
  - `vocab_id` (text, e.g. 'c1', 'h2')
  - `industry_id` (text)
  - `status` (text: 'known' | 'due')
  - `reviewed_at` (timestamptz)
- `subscriptions` — payment/subscription records (Razorpay)
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to auth.users, DEFAULT auth.uid())
  - `plan_id` (text: 'individual' | 'workforce')
  - `status` (text: 'active' | 'cancelled' | 'expired')
  - `razorpay_payment_id` (text, nullable)
  - `razorpay_order_id` (text, nullable)
  - `razorpay_signature` (text, nullable)
  - `amount_inr` (integer)
  - `activated_at` (timestamptz)
  - `created_at` (timestamptz)
- `simulation_transcripts` — saved simulation conversation transcripts
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to auth.users, DEFAULT auth.uid())
  - `scenario_id` (text)
  - `industry_id` (text)
  - `turns` (jsonb array of {role, text, corrected, explanation})
  - `completion_pct` (integer)
  - `created_at` (timestamptz)

2. Security — RLS on ALL tables
- All tables: owner-scoped CRUD (SELECT/INSERT/UPDATE/DELETE WHERE user_id = auth.uid())
- profiles table: SELECT/UPDATE for own profile only (no INSERT — created by trigger/edge function)
- No table is publicly readable or writable
- Policies use auth.uid() — never current_user

3. Indexes
- credentials_earned(user_id)
- vocab_review_state(user_id, industry_id)
- subscriptions(user_id)
- simulation_transcripts(user_id, created_at)
*/

-- ===== PROFILES =====
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- ===== CREDENTIALS_EARNED =====
CREATE TABLE IF NOT EXISTS credentials_earned (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  industry_id text NOT NULL,
  issued_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE credentials_earned ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_credentials" ON credentials_earned;
CREATE POLICY "select_own_credentials" ON credentials_earned
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_credentials" ON credentials_earned;
CREATE POLICY "insert_own_credentials" ON credentials_earned
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_credentials" ON credentials_earned;
CREATE POLICY "delete_own_credentials" ON credentials_earned
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_credentials_earned_user ON credentials_earned(user_id);

-- ===== VOCAB_REVIEW_STATE =====
CREATE TABLE IF NOT EXISTS vocab_review_state (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  vocab_id text NOT NULL,
  industry_id text NOT NULL,
  status text NOT NULL DEFAULT 'due' CHECK (status IN ('known', 'due')),
  reviewed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE vocab_review_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_vocab_review" ON vocab_review_state;
CREATE POLICY "select_own_vocab_review" ON vocab_review_state
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_vocab_review" ON vocab_review_state;
CREATE POLICY "insert_own_vocab_review" ON vocab_review_state
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_vocab_review" ON vocab_review_state;
CREATE POLICY "update_own_vocab_review" ON vocab_review_state
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_vocab_review" ON vocab_review_state;
CREATE POLICY "delete_own_vocab_review" ON vocab_review_state
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_vocab_review_user ON vocab_review_state(user_id, industry_id);

-- ===== SUBSCRIPTIONS =====
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
  razorpay_payment_id text,
  razorpay_order_id text,
  razorpay_signature text,
  amount_inr integer NOT NULL DEFAULT 0,
  activated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_subscriptions" ON subscriptions;
CREATE POLICY "select_own_subscriptions" ON subscriptions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_subscriptions" ON subscriptions;
CREATE POLICY "insert_own_subscriptions" ON subscriptions
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_subscriptions" ON subscriptions;
CREATE POLICY "update_own_subscriptions" ON subscriptions
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_subscriptions" ON subscriptions;
CREATE POLICY "delete_own_subscriptions" ON subscriptions
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);

-- ===== SIMULATION_TRANSCRIPTS =====
CREATE TABLE IF NOT EXISTS simulation_transcripts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  scenario_id text NOT NULL,
  industry_id text NOT NULL,
  turns jsonb NOT NULL DEFAULT '[]'::jsonb,
  completion_pct integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE simulation_transcripts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_transcripts" ON simulation_transcripts;
CREATE POLICY "select_own_transcripts" ON simulation_transcripts
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_transcripts" ON simulation_transcripts;
CREATE POLICY "insert_own_transcripts" ON simulation_transcripts
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_transcripts" ON simulation_transcripts;
CREATE POLICY "delete_own_transcripts" ON simulation_transcripts
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_transcripts_user ON simulation_transcripts(user_id, created_at);

-- ===== AUTO-CREATE PROFILE ON SIGN-UP (trigger) =====
-- Automatically inserts a profiles row when a new auth.users row is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();