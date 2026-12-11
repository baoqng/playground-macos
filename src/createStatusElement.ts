// bloom-deps:
import { GameState } from './types';
import { Color } from './types';

export function createStatusElement(state: GameState): HTMLElement {
  const div = document.createElement('div');
  div.className = 'xiangqi-status';

  let text: string;

  if (state.isCheckmate) {
    const winner = state.activeColor === Color.RED ? 'Black' : 'Red';
    text = `Checkmate! ${winner} wins!`;
  } else if (state.isStalemate) {
    const winner = state.activeColor === Color.RED ? 'Black' : 'Red';
    text = `Stalemate! ${winner} wins!`;
  } else if (state.isCheck) {
    const player = state.activeColor === Color.RED ? 'Red' : 'Black';
    text = `${player}'s turn - CHECK!`;
  } else {
    const player = state.activeColor === Color.RED ? 'Red' : 'Black';
    text = `${player}'s turn`;
  }

  div.textContent = text;
  return div;
}