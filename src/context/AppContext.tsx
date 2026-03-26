import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { getDefaultBackendUrl } from '@/src/config/api';
import { palettes } from '@/src/theme/palettes';
import { FavoriteMap, HistoryItem, ThemeMode } from '@/src/types';

const STORAGE_KEY = '@aide_js_mobile_state_v3';

type PersistedState = {
  themeMode: ThemeMode;
  code: string;
  runCount: number;
  snippetCount: number;
  favorites: FavoriteMap;
  history: HistoryItem[];
  notes: string;
  backendUrl: string;
  useBackendExecution: boolean;
  globalQuery: string;
};

type AppContextValue = {
  ready: boolean;
  themeMode: ThemeMode;
  colors: (typeof palettes)[ThemeMode];
  code: string;
  runCount: number;
  snippetCount: number;
  favorites: FavoriteMap;
  history: HistoryItem[];
  notes: string;
  backendUrl: string;
  useBackendExecution: boolean;
  globalQuery: string;
  chatbotDraft: string;
  setThemeMode: (mode: ThemeMode) => void;
  setCode: (next: string) => void;
  setNotes: (text: string) => void;
  setBackendUrl: (url: string) => void;
  setUseBackendExecution: (enabled: boolean) => void;
  setGlobalQuery: (text: string) => void;
  setChatbotDraft: (text: string) => void;
  formatCode: () => void;
  runCode: () => Promise<{ logs: string[]; error?: string }>;
  insertCode: (text: string, title: string, type?: 'insert' | 'template') => void;
  loadCode: (text: string, title: string, type?: 'template' | 'insert' | 'run') => void;
  addHistory: (title: string, text: string, type: 'run' | 'insert' | 'template') => void;
  toggleFavorite: (kind: keyof FavoriteMap, id: string) => void;
  clearHistory: () => void;
  resetAll: () => void;
};

const initialFavorites: FavoriteMap = { snippets: [], references: [], templates: [] };
const initialCode = `// Bienvenue dans le playground JS mobile\nconst hello = 'Bonjour JavaScript';\nconsole.log(hello);`;

const AppContext = createContext<AppContextValue | null>(null);

function nowLabel() {
  return new Date().toLocaleString('fr-FR');
}

function executeUserCodeLocal(source: string) {
  const logs: string[] = [];
  const fakeConsole = {
    log: (...args: unknown[]) => {
      logs.push(args.map(String).join(' '));
    },
    info: (...args: unknown[]) => {
      logs.push(args.map(String).join(' '));
    },
    warn: (...args: unknown[]) => {
      logs.push(`warn: ${args.map(String).join(' ')}`);
    },
    error: (...args: unknown[]) => {
      logs.push(`error: ${args.map(String).join(' ')}`);
    },
  };

  try {
    const fn = new Function('console', `'use strict';\n${source}`);
    const result = fn(fakeConsole);
    if (typeof result !== 'undefined') {
      logs.push(`result: ${String(result)}`);
    }
    if (logs.length === 0) {
      logs.push('Execution terminee sans sortie console.');
    }
    return { logs };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur inconnue';
    return { logs, error: message };
  }
}

async function executeUserCodeBackend(backendUrl: string, source: string) {
  const response = await fetch(`${backendUrl.replace(/\/$/, '')}/api/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: source }),
  });

  const json = await response.json();
  if (!response.ok) {
    throw new Error(json?.error || 'Erreur backend run');
  }

  return {
    logs: Array.isArray(json?.logs) ? json.logs.map(String) : [],
    error: typeof json?.error === 'string' ? json.error : undefined,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>('contrast');
  const [code, setCode] = useState(initialCode);
  const [runCount, setRunCount] = useState(0);
  const [snippetCount, setSnippetCount] = useState(0);
  const [favorites, setFavorites] = useState<FavoriteMap>(initialFavorites);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [notes, setNotes] = useState('');
  const [backendUrl, setBackendUrl] = useState(getDefaultBackendUrl());
  const [useBackendExecution, setUseBackendExecution] = useState(true);
  const [globalQuery, setGlobalQuery] = useState('');
  const [chatbotDraft, setChatbotDraft] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw) as PersistedState;
        setThemeMode(saved.themeMode ?? 'contrast');
        setCode(saved.code ?? initialCode);
        setRunCount(saved.runCount ?? 0);
        setSnippetCount(saved.snippetCount ?? 0);
        setFavorites(saved.favorites ?? initialFavorites);
        setHistory(saved.history ?? []);
        setNotes(saved.notes ?? '');
        setBackendUrl(saved.backendUrl || getDefaultBackendUrl());
        setUseBackendExecution(saved.useBackendExecution ?? true);
        setGlobalQuery(saved.globalQuery ?? '');
      } catch {
        // ignore corrupted storage and keep defaults
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const payload: PersistedState = {
      themeMode,
      code,
      runCount,
      snippetCount,
      favorites,
      history,
      notes,
      backendUrl,
      useBackendExecution,
      globalQuery,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => undefined);
  }, [
    ready,
    themeMode,
    code,
    runCount,
    snippetCount,
    favorites,
    history,
    notes,
    backendUrl,
    useBackendExecution,
    globalQuery,
  ]);

  const addHistory = (title: string, text: string, type: 'run' | 'insert' | 'template') => {
    const item: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      code: text,
      type,
      at: nowLabel(),
    };
    setHistory((prev) => [item, ...prev].slice(0, 80));
  };

  const runCode = async () => {
    let result: { logs: string[]; error?: string };

    if (useBackendExecution) {
      try {
        result = await executeUserCodeBackend(backendUrl, code);
      } catch (error) {
        const local = executeUserCodeLocal(code);
        const backendMessage = error instanceof Error ? error.message : 'Erreur backend';
        result = {
          logs: [`[fallback local] backend indisponible: ${backendMessage}`, ...local.logs],
          error: local.error,
        };
      }
    } else {
      result = executeUserCodeLocal(code);
    }

    setRunCount((x) => x + 1);
    addHistory('Execution', code, 'run');
    return result;
  };

  const insertCode = (text: string, title: string, type: 'insert' | 'template' = 'insert') => {
    setCode((prev) => `${prev}\n\n${text}`.trim());
    setSnippetCount((x) => x + 1);
    addHistory(title, text, type);
  };

  const loadCode = (text: string, title: string, type: 'template' | 'insert' | 'run' = 'template') => {
    setCode(text);
    addHistory(title, text, type);
  };

  const toggleFavorite = (kind: keyof FavoriteMap, id: string) => {
    setFavorites((prev) => {
      const has = prev[kind].includes(id);
      return {
        ...prev,
        [kind]: has ? prev[kind].filter((x) => x !== id) : [...prev[kind], id],
      };
    });
  };

  const formatCode = () => {
    const next = code
      .split('\n')
      .map((line) => line.trimEnd())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n');
    setCode(next);
  };

  const clearHistory = () => setHistory([]);

  const resetAll = () => {
    setThemeMode('contrast');
    setCode(initialCode);
    setRunCount(0);
    setSnippetCount(0);
    setFavorites(initialFavorites);
    setHistory([]);
    setNotes('');
    setBackendUrl(getDefaultBackendUrl());
    setUseBackendExecution(true);
    setGlobalQuery('');
    setChatbotDraft('');
  };

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      themeMode,
      colors: palettes[themeMode],
      code,
      runCount,
      snippetCount,
      favorites,
      history,
      notes,
      backendUrl,
      useBackendExecution,
      globalQuery,
      chatbotDraft,
      setThemeMode,
      setCode,
      setNotes,
      setBackendUrl,
      setUseBackendExecution,
      setGlobalQuery,
      setChatbotDraft,
      formatCode,
      runCode,
      insertCode,
      loadCode,
      addHistory,
      toggleFavorite,
      clearHistory,
      resetAll,
    }),
    [
      ready,
      themeMode,
      code,
      runCount,
      snippetCount,
      favorites,
      history,
      notes,
      backendUrl,
      useBackendExecution,
      globalQuery,
      chatbotDraft,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
