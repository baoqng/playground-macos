// bloom-deps:
import { BoardState } from '../types';
import { pieceToUnicode } from './pieceToUnicode';

export function createBoardElement(state: BoardState): HTMLDivElement {
  const boardEl = document.createElement('div');
  boardEl.className = 'board';

  for (let row = 7; row >= 0; row--) {
    for (let col = 0; col <= 7; col++) {
      const squareEl = document.createElement('div');
      const colorClass = (row + col) % 2 === 1 ? 'light' : 'dark';
      squareEl.className = `square ${colorClass}`;
      squareEl.dataset.row = String(row);
      squareEl.dataset.col = String(col);

      const piece = state.board[row][col];
      if (piece !== null) {
        squareEl.textContent = pieceToUnicode(piece);
      } else {
        squareEl.textContent = '';
      }

      boardEl.appendChild(squareEl);
    }
  }

  return boardEl;
}