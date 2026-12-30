// bloom-deps: react@^18

import { useCallback, useReducer } from 'react';
import { AppState } from '../types';

interface UndoRedoInternalState {
  past: AppState[];
  present: AppState;
  future: AppState[];
}

type UndoRedoAction =
  | { type: 'SET_STATE'; newState: AppState }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'CLEAR_HISTORY'; freshState: AppState };

function undoRedoReducer(state: UndoRedoInternalState, action: UndoRedoAction): UndoRedoInternalState {
  switch (action.type) {
    case 'SET_STATE':
      return {
        past: [...state.past, state.present],
        present: action.newState,
        future: [],
      };
    case 'UNDO': {
      if (state.past.length === 0) {
        return state;
      }
      const newPast = state.past.slice(0, state.past.length - 1);
      const previousState = state.past[state.past.length - 1];
      return {
        past: newPast,
        present: previousState,
        future: [state.present, ...state.future],
      };
    }
    case 'REDO': {
      if (state.future.length === 0) {
        return state;
      }
      const [nextState, ...remainingFuture] = state.future;
      return {
        past: [...state.past, state.present],
        present: nextState,
        future: remainingFuture,
      };
    }
    case 'CLEAR_HISTORY':
      return {
        past: [],
        present: action.freshState,
        future: [],
      };
    default:
      return state;
  }
}

export function useUndoRedo(initialState: AppState): {
  state: AppState;
  setState: (newState: AppState) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  clearHistory: (freshState: AppState) => void;
} {
  const [internalState, dispatch] = useReducer(undoRedoReducer, {
    past: [],
    present: initialState,
    future: [],
  });

  const setState = useCallback((newState: AppState) => {
    dispatch({ type: 'SET_STATE', newState });
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const redo = useCallback(() => {
    dispatch({ type: 'REDO' });
  }, []);

  const clearHistory = useCallback((freshState: AppState) => {
    dispatch({ type: 'CLEAR_HISTORY', freshState });
  }, []);

  return {
    state: internalState.present,
    setState,
    undo,
    redo,
    canUndo: internalState.past.length > 0,
    canRedo: internalState.future.length > 0,
    clearHistory,
  };
}