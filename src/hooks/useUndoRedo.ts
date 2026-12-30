// bloom-deps: react@^18

import { useState } from 'react';

export function useUndoRedo<T>(initialState: T): {
  state: T;
  setState: (newState: T) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: (resetState: T) => void;
} {
  const [past, setPast] = useState<T[]>([]);
  const [present, setPresent] = useState<T>(initialState);
  const [future, setFuture] = useState<T[]>([]);

  const setState = (newState: T): void => {
    setPast(prevPast => [...prevPast, present]);
    setPresent(newState);
    setFuture([]);
  };

  const undo = (): void => {
    if (past.length === 0) return;
    const newPresent = past[past.length - 1];
    setPast(prevPast => prevPast.slice(0, prevPast.length - 1));
    setFuture(prevFuture => [present, ...prevFuture]);
    setPresent(newPresent);
  };

  const redo = (): void => {
    if (future.length === 0) return;
    const newPresent = future[0];
    setPast(prevPast => [...prevPast, present]);
    setFuture(prevFuture => prevFuture.slice(1));
    setPresent(newPresent);
  };

  const reset = (resetState: T): void => {
    setPast([]);
    setPresent(resetState);
    setFuture([]);
  };

  return {
    state: present,
    setState,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    reset,
  };
}