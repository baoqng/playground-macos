import { useCallback, useRef, useState } from 'react';

export function useUndoRedo<T>(initialState: T): {
  state: T;
  setState: (newState: T) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
} {
  const pastRef = useRef<T[]>([]);
  const futureRef = useRef<T[]>([]);
  const presentRef = useRef<T>(initialState);
  const [, forceRender] = useState(0);

  const rerender = useCallback(() => {
    forceRender(c => c + 1);
  }, []);

  const setState = useCallback((newState: T) => {
    pastRef.current = [...pastRef.current, presentRef.current];
    futureRef.current = [];
    presentRef.current = newState;
    rerender();
  }, [rerender]);

  const undo = useCallback(() => {
    if (pastRef.current.length === 0) return;
    const past = pastRef.current;
    const previous = past[past.length - 1];
    pastRef.current = past.slice(0, past.length - 1);
    futureRef.current = [presentRef.current, ...futureRef.current];
    presentRef.current = previous;
    rerender();
  }, [rerender]);

  const redo = useCallback(() => {
    if (futureRef.current.length === 0) return;
    const future = futureRef.current;
    const next = future[0];
    futureRef.current = future.slice(1);
    pastRef.current = [...pastRef.current, presentRef.current];
    presentRef.current = next;
    rerender();
  }, [rerender]);

  const canUndo = pastRef.current.length > 0;
  const canRedo = futureRef.current.length > 0;

  return {
    state: presentRef.current,
    setState,
    undo,
    redo,
    canUndo,
    canRedo,
  };
}