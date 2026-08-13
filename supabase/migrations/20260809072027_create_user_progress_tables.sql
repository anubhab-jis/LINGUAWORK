/*
# Create user progress tables for LinguaWork

1. New Tables
- `user_progress` — per-user scenario completion, earned credentials, vocab stats, streak
  - `user_id` (uuid, PK + FK to auth.users, defaults to auth.uid())
  - `scenarios` (jsonb, scenarioId -> completion %)
  - `earned_credentials` (text[], industry IDs earned)
  - `vocab` (jsonb, industryId -> { known, total })
  - `streak` (int, default 0)
  - `last_active` (date, default today)
  - `updated_at` (timestamptz, auto-updated)
- `mentor_messages` — AI mentor chat history per user
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to auth.users, defaults to auth.uid())
  - `role` (text: 'user' | 'assistant')
  - `text` (text)
  - `created_at` (timestamptz, default now())

2. Security
- RLS enabled on both tables.
- Owner-scoped CRUD: authenticated users can only access their own rows.
*/

CREATE TABLE IF NOT EXISTS user_progress (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  scenarios jsonb NOT NULL DEFAULT '{}'::jsonb,
  earned_credentials text[] NOT NULL DEFAULT '{}',
  vocab jsonb NOT NULL DEFAULT '{}'::jsonb,
  streak integer NOT NULL DEFAULT 0,
  last_active date NOT NULL DEFAULT CURRENT_DATE,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_progress" ON user_progress;
CREATE POLICY "select_own_progress" ON user_progress
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_progress" ON user_progress;
CREATE POLICY "insert_own_progress" ON user_progress
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_progress" ON user_progress;
CREATE POLICY "update_own_progress" ON user_progress
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_progress" ON user_progress;
CREATE POLICY "delete_own_progress" ON user_progress
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS mentor_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE mentor_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_messages" ON mentor_messages;
CREATE POLICY "select_own_messages" ON mentor_messages
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_messages" ON mentor_messages;
CREATE POLICY "insert_own_messages" ON mentor_messages
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_messages" ON mentor_messages;
CREATE POLICY "delete_own_messages" ON mentor_messages
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_mentor_messages_user_id ON mentor_messages(user_id, created_at);
