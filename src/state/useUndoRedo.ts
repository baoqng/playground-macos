// bloom-deps: react@^18

import { useState, useCallback, useRef } from 'react';
import type { AppState, Action } from '../types';

export function useUndoRedo(
  reducer: (state: AppState, action: Action) => AppState,
  initialState: AppState
): {
  state: AppState;
  dispatch: (action: Action) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
} {
  const [history, setHistory] = useState<AppState[]>([initialState]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const historyRef = useRef(history);
  historyRef.current = history;

  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const dispatch = useCallback(
    (action: Action) => {
      const prevHistory = historyRef.current;
      const prevIndex = currentIndexRef.current;
      const currentState = prevHistory[prevIndex];
      const newState = reducer(currentState, action);
      const truncated = prevHistory.slice(0, prevIndex + 1);
      const newHistory = [...truncated, newState];
      setHistory(newHistory);
      setCurrentIndex(prevIndex + 1);
    },
    [reducer]
  );

  const undo = useCallback(() => {
    setCurrentIndex((prevIndex) => {
      if (prevIndex > 0) {
        return prevIndex - 1;
      }
      return prevIndex;
    });
  }, []);

  const redo = useCallback(() => {
    setCurrentIndex((prevIndex) => {
      const len = historyRef.current.length;
      if (prevIndex < len - 1) {
        return prevIndex + 1;
      }
      return prevIndex;
    });
  }, []);

  const state = history[currentIndex];
  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  return { state, dispatch, undo, redo, canUndo, canRedo };
}