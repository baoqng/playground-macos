// bloom-deps:
import { BoardState, Color } from '../types';

export function updateStatusText(statusEl: HTMLDivElement, state: BoardState): void {
  const colorName = state.turn === Color.White ? 'White' : 'Black';
  const oppositeColorName = state.turn === Color.White ? 'Black' : 'White';

  switch (state.status) {
    case 'playing':
      statusEl.textContent = `${colorName} to move`;
      break;
    case 'check':
      statusEl.textContent = `${colorName} is in check`;
      break;
    case 'checkmate':
      statusEl.textContent = `Checkmate! ${oppositeColorName} wins`;
      break;
    case 'stalemate':
      statusEl.textContent = 'Stalemate! Draw';
      break;
  }
}