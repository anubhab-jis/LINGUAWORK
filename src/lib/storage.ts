import { supabase } from './supabase';
import type { ProgressState, ChatMessage } from './types';

export function loadLocalProgress(): ProgressState {
  const raw = localStorage.getItem('linguawork:progress');
  if (!raw) return defaultProgress();
  try { return JSON.parse(raw) as ProgressState; } catch { return defaultProgress(); }
}

export function saveLocalProgress(state: ProgressState): void {
  localStorage.setItem('linguawork:progress', JSON.stringify(state));
}

export function defaultProgress(): ProgressState {
  return {
    scenarios: { 'const-safety': 68, 'const-tool': 60, 'const-clock': 76 },
    earnedCredentials: [],
    vocab: {},
    streak: 4,
    lastActive: new Date().toISOString().slice(0, 10),
  };
}

export async function loadRemoteProgress(userId: string): Promise<ProgressState | null> {
  const { data, error } = await supabase
    .from('user_progress')
    .select('scenarios, earned_credentials, vocab, streak, last_active')
    .eq('user_id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return {
    scenarios: (data.scenarios as Record<string, number>) ?? {},
    earnedCredentials: (data.earned_credentials as string[]) ?? [],
    vocab: (data.vocab as Record<string, { known: number; total: number }>) ?? {},
    streak: data.streak ?? 0,
    lastActive: data.last_active ?? new Date().toISOString().slice(0, 10),
  };
}

export async function saveRemoteProgress(userId: string, state: ProgressState): Promise<void> {
  const payload = {
    user_id: userId,
    scenarios: state.scenarios,
    earned_credentials: state.earnedCredentials,
    vocab: state.vocab,
    streak: state.streak,
    last_active: state.lastActive,
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase.from('user_progress').upsert(payload);
  if (error) console.error('Failed to save progress:', error.message);
}

export async function loadRemoteMentorHistory(userId: string): Promise<ChatMessage[]> {
  const { data, error } = await supabase
    .from('mentor_messages')
    .select('id, role, text, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(50);
  if (error || !data) return [];
  return data.map((r) => ({
    id: r.id,
    role: r.role as 'user' | 'assistant',
    text: r.text,
    timestamp: new Date(r.created_at).getTime(),
  }));
}

export async function saveRemoteMentorMessage(userId: string, msg: ChatMessage): Promise<void> {
  const { error } = await supabase.from('mentor_messages').insert({
    user_id: userId,
    role: msg.role,
    text: msg.text,
  });
  if (error) console.error('Failed to save mentor message:', error.message);
}

export async function clearRemoteMentorHistory(userId: string): Promise<void> {
  const { error } = await supabase.from('mentor_messages').delete().eq('user_id', userId);
  if (error) console.error('Failed to clear mentor history:', error.message);
}

export function loadMentorHistory(): ChatMessage[] {
  const raw = localStorage.getItem('linguawork:mentor');
  if (!raw) return [];
  try { return JSON.parse(raw) as ChatMessage[]; } catch { return []; }
}

export function saveMentorHistory(messages: ChatMessage[]): void {
  localStorage.setItem('linguawork:mentor', JSON.stringify(messages));
}

export interface AppSettings {
  geminiApiKey?: string;
}

export function loadSettings(): AppSettings {
  const raw = localStorage.getItem('linguawork:settings');
  if (!raw) return {};
  try { return JSON.parse(raw) as AppSettings; } catch { return {}; }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem('linguawork:settings', JSON.stringify(settings));
}
