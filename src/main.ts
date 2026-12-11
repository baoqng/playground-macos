// bloom-deps:
import { setupStyles } from './setupStyles';
import { createInitialState } from './createInitialState';
import { handleCellClick } from './handleCellClick';
import { renderGame } from './renderGame';
import { GameState } from './types';

export function initGame(rootElement?: HTMLElement): void {
  let root: HTMLElement;

  try {
    root = rootElement ?? document.getElementById('app') ?? document.body;
  } catch (err) {
    console.error('[initGame] Failed to resolve root element:', err);
    root = document.body;
  }

  try {
    setupStyles();
  } catch (err) {
    console.error('[initGame] setupStyles() failed:', err);
  }

  let state: GameState;

  try {
    state = createInitialState();
  } catch (err) {
    console.error('[initGame] createInitialState() failed:', err);
    throw new Error('[initGame] Cannot initialize game state: ' + String(err));
  }

  const onClick = (row: number, col: number): void => {
    try {
      const newState = handleCellClick(state, row, col);
      state = newState;
    } catch (err) {
      console.error(`[initGame] handleCellClick(${row}, ${col}) failed:`, err);
      return;
    }

    try {
      render();
    } catch (err) {
      console.error('[initGame] render() failed after click:', err);
    }
  };

  const render = (): void => {
    try {
      renderGame(state, root, onClick);
    } catch (err) {
      console.error('[initGame] renderGame() failed:', err);
    }
  };

  try {
    render();
  } catch (err) {
    console.error('[initGame] Initial render() failed:', err);
  }
}

initGame();