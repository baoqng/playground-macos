import { GameState } from '../types';
import { isKingInCheck } from '../detection/isKingInCheck';

export function createStatusElement(): HTMLElement {
  const div = document.createElement('div');
  div.className = 'status';
  div.textContent = 'White to move';
  return div;
}

export function updateStatus(el: HTMLElement, state: GameState): void {
  if (state.gameOver) {
    el.textContent = state.result ?? '';
    return;
  }

  const color = state.currentTurn;
  const capitalized = color.charAt(0).toUpperCase() + color.slice(1);

  let inCheck = false;
  try {
    inCheck = isKingInCheck(state.board, color);
  } catch (e) {
    inCheck = false;
  }

  if (inCheck) {
    el.textContent = `${capitalized} is in check! ${capitalized} to move`;
  } else {
    el.textContent = `${capitalized} to move`;
  }
}