// bloom-deps:
import { GameStatus, Color } from '../types';

export function createStatusDisplay(): HTMLDivElement {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    throw new Error('document is undefined or document.createElement is not available');
  }

  const div = document.createElement('div');
  div.className = 'status-text';
  div.textContent = '';
  return div;
}

export function updateStatusDisplay(
  statusElement: HTMLElement,
  status: GameStatus,
  currentTurn: Color,
  winner?: Color
): void {
  if (statusElement === null || statusElement === undefined) {
    throw new Error('statusElement is null or undefined');
  }

  if (!('textContent' in statusElement)) {
    throw new Error('statusElement does not have a textContent property');
  }

  switch (status) {
    case 'playing':
      statusElement.textContent = currentTurn === 'white' ? "White's turn" : "Black's turn";
      break;
    case 'check':
      statusElement.textContent = 'Check!';
      break;
    case 'checkmate': {
      const winnerLabel = winner ? (winner === 'white' ? 'White' : 'Black') : '';
      statusElement.textContent = winnerLabel ? `Checkmate! ${winnerLabel} wins!` : 'Checkmate!';
      break;
    }
    case 'stalemate':
      statusElement.textContent = 'Stalemate — Draw!';
      break;
    default:
      statusElement.textContent = '';
      break;
  }
}