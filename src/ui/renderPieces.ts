// bloom-deps:
import { Board } from '../types';
import { getPieceChar } from './getPieceChar';

export function renderPieces(cells: HTMLDivElement[][], board: Board): void {
  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const cell = cells[row][col];
      cell.innerHTML = '';

      const piece = board[row][col];
      if (piece !== null && piece !== undefined) {
        const span = document.createElement('span');
        span.classList.add('piece');

        if (piece.color === 'red') {
          span.classList.add('red');
        } else if (piece.color === 'black') {
          span.classList.add('black');
        }

        span.textContent = getPieceChar(piece);
        cell.appendChild(span);
      }
    }
  }
}