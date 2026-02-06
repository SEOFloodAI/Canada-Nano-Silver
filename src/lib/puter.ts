// Puter.js Service Helper
// Puter.js is loaded via CDN in index.html

declare global {
  interface Window {
    puter: any;
  }
}

export const getPuter = () => {
  if (typeof window !== 'undefined' && window.puter) {
    return window.puter;
  }
  return null;
};

export const isPuterAvailable = (): boolean => {
  return typeof window !== 'undefined' && !!window.puter;
};

// AI Chat using Puter.js - supports multiple models
export const puterAIChat = async (
  prompt: string,
  model: string = 'gpt-4o-mini',
  systemPrompt?: string
): Promise<string> => {
  const puter = getPuter();
  if (!puter) {
    return 'AI service is currently unavailable. Please ensure Puter.js is loaded.';
  }

  try {
    const messages: any[] = [];
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    const response = await puter.ai.chat(prompt, {
      model: model,
      system: systemPrompt || undefined,
    });

    if (typeof response === 'string') return response;
    if (response?.message?.content) return response.message.content;
    if (response?.text) return response.text;
    return String(response);
  } catch (error: any) {
    console.error('Puter AI Chat error:', error);
    return `AI Error: ${error.message || 'Unknown error occurred'}`;
  }
};

// Cloud Storage CRUD operations
export const puterStorage = {
  async save(path: string, data: any): Promise<boolean> {
    const puter = getPuter();
    if (!puter) return false;
    try {
      const content = JSON.stringify(data);
      await puter.fs.write(path, content, { createMissingParents: true });
      return true;
    } catch (error) {
      console.error('Puter storage save error:', error);
      // Fallback to localStorage
      try {
        localStorage.setItem(`puter_${path}`, JSON.stringify(data));
        return true;
      } catch { return false; }
    }
  },

  async load(path: string): Promise<any | null> {
    const puter = getPuter();
    if (!puter) {
      // Fallback to localStorage
      const local = localStorage.getItem(`puter_${path}`);
      return local ? JSON.parse(local) : null;
    }
    try {
      const file = await puter.fs.read(path);
      const text = await file.text();
      return JSON.parse(text);
    } catch (error) {
      // Fallback to localStorage
      const local = localStorage.getItem(`puter_${path}`);
      return local ? JSON.parse(local) : null;
    }
  },

  async delete(path: string): Promise<boolean> {
    const puter = getPuter();
    if (!puter) {
      localStorage.removeItem(`puter_${path}`);
      return true;
    }
    try {
      await puter.fs.delete(path);
      return true;
    } catch (error) {
      localStorage.removeItem(`puter_${path}`);
      return true;
    }
  },

  async list(path: string): Promise<any[]> {
    const puter = getPuter();
    if (!puter) return [];
    try {
      const items = await puter.fs.readdir(path);
      return items || [];
    } catch (error) {
      return [];
    }
  },

  async mkdir(path: string): Promise<boolean> {
    const puter = getPuter();
    if (!puter) return false;
    try {
      await puter.fs.mkdir(path, { createMissingParents: true });
      return true;
    } catch { return false; }
  }
};

// Available AI models through Puter.js
export const AI_MODELS = [
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', best_for: 'General tasks' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', best_for: 'Complex reasoning' },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', best_for: 'Analysis & writing' },
  { id: 'claude-3-haiku', name: 'Claude 3 Haiku', provider: 'Anthropic', best_for: 'Fast responses' },
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'Google', best_for: 'Quick tasks' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'Google', best_for: 'Latest capabilities' },
  { id: 'mistral-large', name: 'Mistral Large', provider: 'Mistral', best_for: 'Multilingual' },
  { id: 'llama-3.1-70b', name: 'Llama 3.1 70B', provider: 'Meta', best_for: 'Open source' },
  { id: 'deepseek-chat', name: 'DeepSeek Chat', provider: 'DeepSeek', best_for: 'Coding' },
  { id: 'qwen-2.5-72b', name: 'Qwen 2.5 72B', provider: 'Alibaba', best_for: 'Reasoning' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'Google', best_for: 'Long context' },
  { id: 'grok-2', name: 'Grok 2', provider: 'xAI', best_for: 'Real-time info' },
];

// AI Image Generation via Puter.js
export const puterGenerateImage = async (prompt: string): Promise<string | null> => {
  const puter = getPuter();
  if (!puter) return null;
  try {
    const result = await puter.ai.txt2img(prompt);
    if (result instanceof Blob) {
      return URL.createObjectURL(result);
    }
    return null;
  } catch (error) {
    console.error('Image generation error:', error);
    return null;
  }
};
