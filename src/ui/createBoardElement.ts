// bloom-deps:
import { Piece } from '../types';
import { pieceToUnicode } from './pieceToUnicode';

export function createBoardElement(board: (Piece | null)[][]): HTMLElement {
  const boardEl = document.createElement('div');
  boardEl.className = 'chess-board';

  for (let row = 7; row >= 0; row--) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement('div');
      const colorClass = (row + col) % 2 === 0 ? 'light' : 'dark';
      square.className = `square ${colorClass}`;
      square.dataset.row = String(row);
      square.dataset.col = String(col);

      const piece = board[row][col];
      if (piece !== null && piece !== undefined) {
        const span = document.createElement('span');
        span.className = 'piece';
        span.textContent = pieceToUnicode(piece);
        square.appendChild(span);
      }

      boardEl.appendChild(square);
    }
  }

  return boardEl;
}