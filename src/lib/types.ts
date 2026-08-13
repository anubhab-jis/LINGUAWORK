export type IndustryId =
  | 'healthcare'
  | 'construction'
  | 'tech'
  | 'finance'
  | 'logistics'
  | 'hospitality'
  | 'law';

export interface Industry {
  id: IndustryId;
  name: string;
  image: string;
  accent: string;
  accentHex: string;
  description: string;
  freeUnlocked: boolean;
}

export interface Scenario {
  id: string;
  industryId: IndustryId;
  title: string;
  prompt: string;
  role: string;
  setting: string;
  objective: string;
  locked: boolean;
}

export interface VocabCard {
  id: string;
  term: string;
  definition: string;
  example: string;
  pronunciation?: string;
}

export interface ConversationTurn {
  id: string;
  role: 'user' | 'npc';
  raw?: string;
  corrected?: string;
  explanation?: string;
  text: string;
  timestamp: number;
}

export interface ProgressState {
  scenarios: Record<string, number>; // scenarioId -> completion %
  earnedCredentials: string[]; // industryId
  vocab: Record<string, { known: number; total: number }>;
  streak: number;
  lastActive: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}
