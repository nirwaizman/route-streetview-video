import { AIModelId, AIModelInfo, Prompt } from './types';

export const AI_MODELS: Record<AIModelId, AIModelInfo> = {
  claude: { id: 'claude', name: 'Claude', emoji: '🟠', color: '#D97757' },
  chatgpt: { id: 'chatgpt', name: 'ChatGPT', emoji: '🟢', color: '#10A37F' },
  gemini: { id: 'gemini', name: 'Gemini', emoji: '🔵', color: '#4285F4' },
  grok: { id: 'grok', name: 'Grok', emoji: '⚫', color: '#71767B' },
};

export const MODEL_ORDER: AIModelId[] = ['claude', 'chatgpt', 'gemini', 'grok'];

export function bestModel(prompt: Prompt): AIModelInfo {
  let best: AIModelId = MODEL_ORDER[0];
  for (const id of MODEL_ORDER) {
    if (prompt.modelRatings[id] > prompt.modelRatings[best]) best = id;
  }
  return AI_MODELS[best];
}

export function rankedModels(prompt: Prompt): { model: AIModelInfo; score: number }[] {
  return MODEL_ORDER.map((id) => ({ model: AI_MODELS[id], score: prompt.modelRatings[id] })).sort(
    (a, b) => b.score - a.score
  );
}
