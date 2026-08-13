import { createContext, useContext, useCallback, useEffect, useRef, type ReactNode } from 'react';
import { useSyncExternalStore } from 'react';
import { defaultProgress, loadLocalProgress, saveLocalProgress, loadRemoteProgress, saveRemoteProgress } from './storage';
import type { ProgressState, IndustryId } from './types';
import { useAuth } from './auth';

const listeners = new Set<() => void>();
let currentState = loadLocalProgress();
let currentUserId: string | null = null;
let remoteLoaded = false;

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getSnapshot() {
  return currentState;
}

function setState(next: ProgressState, skipRemote = false) {
  currentState = next;
  saveLocalProgress(next);
  if (currentUserId && !skipRemote) {
    saveRemoteProgress(currentUserId, next).catch(() => {});
  }
  listeners.forEach((l) => l());
}

export function useProgress() {
  const { user } = useAuth();
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const userRef = useRef(user);
  userRef.current = user;

  useEffect(() => {
    if (user && (!remoteLoaded || currentUserId !== user.id)) {
      currentUserId = user.id;
      remoteLoaded = true;
      loadRemoteProgress(user.id).then((remote) => {
        if (remote) {
          currentState = remote;
          saveLocalProgress(remote);
          listeners.forEach((l) => l());
        } else {
          saveRemoteProgress(user.id, currentState).catch(() => {});
        }
      });
    } else if (!user) {
      currentUserId = null;
      remoteLoaded = false;
      if (!Object.keys(currentState.scenarios).length) {
        currentState = defaultProgress();
        listeners.forEach((l) => l());
      }
    }
  }, [user]);

  const setScenarioProgress = useCallback((scenarioId: string, pct: number) => {
    setState({
      ...currentState,
      scenarios: { ...currentState.scenarios, [scenarioId]: Math.max(currentState.scenarios[scenarioId] ?? 0, pct) },
    });
  }, []);

  const earnCredential = useCallback((industryId: IndustryId) => {
    if (currentState.earnedCredentials.includes(industryId)) return;
    setState({ ...currentState, earnedCredentials: [...currentState.earnedCredentials, industryId] });
  }, []);

  const recordVocab = useCallback((industryId: IndustryId, known: number, total: number) => {
    setState({ ...currentState, vocab: { ...currentState.vocab, [industryId]: { known, total } } });
  }, []);

  return { state, setScenarioProgress, earnCredential, recordVocab };
}

export const ProgressContext = createContext<ReturnType<typeof useProgress> | null>(null);

export function useProgressContext(): ReturnType<typeof useProgress> {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgressContext must be used within ProgressProvider');
  return ctx;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const value = useProgress();
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}
