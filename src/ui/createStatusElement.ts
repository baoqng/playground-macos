// bloom-deps:
import { GameState } from '../types';
import { isInCheck } from '../detection/isInCheck';

export function createStatusElement(state: GameState): HTMLDivElement {
  const div = document.createElement('div');
  div.id = 'status-display';
  div.className = 'status-display';

  if (state.status === 'checkmate' || state.status === 'stalemate') {
    div.textContent = 'Game Over';
  } else {
    const colorLabel = state.activeColor === 'white' ? 'White' : 'Black';
    const inCheck = isInCheck(state.board, state.activeColor);
    if (inCheck) {
      div.textContent = `${colorLabel}'s turn - Check!`;
    } else {
      div.textContent = `${colorLabel}'s turn`;
    }
  }

  return div;
}