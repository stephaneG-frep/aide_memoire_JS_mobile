export type ThemeMode = 'contrast' | 'dark' | 'colorful';

export type FavoriteMap = {
  snippets: string[];
  references: string[];
  templates: string[];
};

export type HistoryItem = {
  id: string;
  title: string;
  code: string;
  type: 'run' | 'insert' | 'template';
  at: string;
};

export type Snippet = {
  id: string;
  label: string;
  category: string;
  description: string;
  code: string;
};

export type ReferenceItem = {
  id: string;
  topic: string;
  family: string;
  explanation: string;
  example: string;
};

export type TemplateItem = {
  id: string;
  title: string;
  level: string;
  code: string;
};

export type ChatProvider =
  | 'openai'
  | 'claude'
  | 'mistral'
  | 'gemini'
  | 'grok'
  | 'perplexity';

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};
