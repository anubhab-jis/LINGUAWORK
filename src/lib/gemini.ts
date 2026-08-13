import type { ConversationTurn, ChatMessage, Scenario } from './types';

const EDGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/gemini-ai`;

function authHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
  };
}

function sanitize(text: string): string {
  return text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, '').trim();
}

async function callEdge(body: Record<string, unknown>): Promise<string> {
  const res = await fetch(EDGE_URL, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Request failed (${res.status})`);
  }
  const data = await res.json();
  if (!data.text) throw new Error('AI service returned an empty response.');
  return data.text as string;
}

export interface CorrectionResult {
  transcript: string;
  corrected: string;
  explanation: string;
}

function parseCorrection(text: string): CorrectionResult {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');
  }
  try {
    const parsed = JSON.parse(cleaned);
    return {
      transcript: parsed.transcript ?? '',
      corrected: parsed.corrected ?? '',
      explanation: parsed.explanation ?? '',
    };
  } catch {
    return { transcript: text, corrected: text, explanation: '' };
  }
}

export async function transcribeAndCorrect(audioBlob: Blob, industryContext: string): Promise<CorrectionResult> {
  const dataUri = await blobToDataUri(audioBlob);
  const mimeType = audioBlob.type || 'audio/webm';
  const systemInstruction = `You are a workplace English coach helping a non-native speaker in the "${industryContext}" industry. The user is speaking in a roleplay scenario. You will receive an audio clip. Do three things: (1) transcribe what the user said, (2) correct grammar and phrasing to natural workplace English while keeping the meaning, (3) give a short plain-English explanation of the main fix. Respond ONLY as JSON with keys: transcript, corrected, explanation. Keep explanation under 30 words.`;
  const contents = [{ parts: [{ inlineData: { mimeType, data: dataUri.split(',')[1] } }] }];
  const text = await callEdge({ type: 'transcribe', systemInstruction, contents });
  return parseCorrection(text);
}

export async function correctText(userText: string, industryContext: string): Promise<CorrectionResult> {
  const sanitized = sanitize(userText);
  if (!sanitized) throw new Error('Please enter a message before sending.');
  if (sanitized.length > 2000) throw new Error('Message too long. Keep it under 2000 characters.');
  const systemInstruction = `You are a workplace English coach helping a non-native speaker in the "${industryContext}" industry. Correct the user text to natural workplace English while keeping the meaning, then give a short plain-English explanation of the main fix. Respond ONLY as JSON with keys: transcript (the original text), corrected, explanation. Keep explanation under 30 words.`;
  const text = await callEdge({ type: 'correct', systemInstruction, userText: sanitized });
  return parseCorrection(text);
}

export async function getNpcReply(scenario: Scenario, history: ConversationTurn[]): Promise<string> {
  const systemInstruction = `${scenario.prompt} Your role: ${scenario.role}. Setting: ${scenario.setting}. Objective for the learner: ${scenario.objective}. Stay in character. Keep replies short (1-3 sentences), natural, and push the conversation forward. If the learner communicates clearly and the objective is met, signal that the scenario is complete by ending your reply with the exact token [COMPLETE].`;
  const historyText = history
    .map((t) => `${t.role === 'user' ? 'Learner' : scenario.role}: ${t.corrected ?? t.text}`)
    .join('\n');
  const contents = [{ parts: [{ text: historyText || '(Conversation just started. Greet the learner in character.)' }] }];
  return callEdge({ type: 'npc', systemInstruction, contents });
}

export async function mentorChat(message: string, history: ChatMessage[]): Promise<string> {
  const sanitized = sanitize(message);
  if (!sanitized) throw new Error('Please enter a message before sending.');
  if (sanitized.length > 2000) throw new Error('Message too long. Keep it under 2000 characters.');
  const systemInstruction = 'You are Aria, a warm, encouraging career-language coach for migrant workers and non-native English speakers. Explain grammar rules simply, share workplace norms, and give practical interview tips. Keep replies concise, friendly, and practical. Use simple English. Never use jargon without explaining it.';
  const chatHistory = history.slice(-12).map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }],
  }));
  return callEdge({ type: 'mentor', systemInstruction, userText: sanitized, history: chatHistory });
}

function blobToDataUri(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      if (!result) return reject(new Error('Failed to read audio'));
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Failed to read audio'));
    reader.readAsDataURL(blob);
  });
}
