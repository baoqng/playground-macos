// bloom-deps:
import { Board } from '../types';
import { pieceToUnicode } from './pieceToUnicode';

export function renderPieces(board: Board, squareEls: HTMLElement[][]): void {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      const el = squareEls[row][col];
      if (piece !== null) {
        el.textContent = pieceToUnicode(piece);
        el.classList.add('piece');
      } else {
        el.textContent = '';
        el.classList.remove('piece');
      }
    }
  }
}