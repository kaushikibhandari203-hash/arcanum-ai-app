export interface Character {
  id: string;
  user_id: string;
  name: string;
  avatar_url: string;
  description: string;
  system_prompt: string;
  personality_traits: string[];
  speaking_style: string;
  created_at: string;
  updated_at: string;
}

export interface Chat {
  id: string;
  user_id: string;
  character_id: string;
  title: string;
  created_at: string;
  updated_at: string;
  character?: Character;
}

export interface Message {
  id: string;
  chat_id: string;
  role: 'user' | 'assistant';
  content: string;
  model_used: string;
  created_at: string;
}

export interface MemoryEntry {
  id: string;
  user_id: string;
  chat_id: string | null;
  content: string;
  category: 'pinned_lore' | 'recent_fact';
  source: 'manual' | 'auto';
  created_at: string;
}

export type Page = 'chats' | 'characters' | 'settings';
