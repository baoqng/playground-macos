// bloom-deps: react@^18

import { useState, useRef, useCallback } from 'react';

export function useUndoRedo<T>(initialState: T): {
  state: T;
  setState: (newState: T) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
} {
  const historyRef = useRef<T[]>([initialState]);
  const pointerRef = useRef<number>(0);

  const [state, setReactState] = useState<T>(initialState);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);

  const syncDerivedState = useCallback(() => {
    const pointer = pointerRef.current;
    const history = historyRef.current;
    setReactState(history[pointer]);
    setCanUndo(pointer > 0);
    setCanRedo(pointer < history.length - 1);
  }, []);

  const setState = useCallback((newState: T) => {
    const pointer = pointerRef.current;
    const history = historyRef.current;
    // Truncate redo history
    historyRef.current = history.slice(0, pointer + 1);
    // Push new state
    historyRef.current.push(newState);
    // Advance pointer
    pointerRef.current = historyRef.current.length - 1;
    syncDerivedState();
  }, [syncDerivedState]);

  const undo = useCallback(() => {
    if (pointerRef.current > 0) {
      pointerRef.current -= 1;
      syncDerivedState();
    }
  }, [syncDerivedState]);

  const redo = useCallback(() => {
    if (pointerRef.current < historyRef.current.length - 1) {
      pointerRef.current += 1;
      syncDerivedState();
    }
  }, [syncDerivedState]);

  return { state, setState, undo, redo, canUndo, canRedo };
}