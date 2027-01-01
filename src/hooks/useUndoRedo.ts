// bloom-deps:
import { useState, useCallback } from 'react';
import { AppState } from '../types';

export function useUndoRedo(initialState: AppState): {
  state: AppState;
  setState: (newState: AppState) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
} {
  const [past, setPast] = useState<AppState[]>([]);
  const [present, setPresent] = useState<AppState>(initialState);
  const [future, setFuture] = useState<AppState[]>([]);

  const setState = useCallback((newState: AppState) => {
    setPast((prevPast) => [...prevPast, present]);
    setPresent(newState);
    setFuture([]);
  }, [present]);

  const undo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);
    setPast(newPast);
    setFuture((prevFuture) => [present, ...prevFuture]);
    setPresent(previous);
  }, [past, present]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    const newFuture = future.slice(1);
    setFuture(newFuture);
    setPast((prevPast) => [...prevPast, present]);
    setPresent(next);
  }, [future, present]);

  return {
    state: present,
    setState,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}