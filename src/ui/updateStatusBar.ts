// bloom-deps:
import { BoardState, Color } from '../types';

export function updateStatusBar(statusEl: HTMLElement, state: BoardState, gameStatus: string): void {
  if (statusEl === null || statusEl === undefined || typeof statusEl.textContent === 'undefined') {
    throw new TypeError('statusEl must be a valid HTMLElement with a textContent property');
  }
  if (state === null || state === undefined || !('activeColor' in state)) {
    throw new TypeError('state must be a valid BoardState object with an activeColor property');
  }
  if (gameStatus === null || gameStatus === undefined) {
    throw new TypeError('gameStatus must not be null or undefined');
  }

  const activeColor = state.activeColor;
  const colorName = activeColor === Color.White ? Color.White : Color.Black;
  const oppositeColor = activeColor === Color.White ? Color.Black : Color.White;

  switch (gameStatus) {
    case 'checkmate':
      statusEl.textContent = `Checkmate! ${oppositeColor} wins!`;
      break;
    case 'stalemate':
      statusEl.textContent = `Stalemate! The game is a draw.`;
      break;
    case 'check':
      statusEl.textContent = `${colorName} is in check. ${colorName}'s turn.`;
      break;
    case 'playing':
    default:
      statusEl.textContent = `${colorName}'s turn.`;
      break;
  }
}