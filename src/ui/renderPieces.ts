// bloom-deps:
import { BoardState } from '../types';
import { pieceToUnicode } from './pieceToUnicode';

export function renderPieces(board: BoardState, boardElement: HTMLElement): void {
  const squares = boardElement.querySelectorAll('[data-row][data-col]');

  if (squares.length === 64) {
    squares.forEach((square) => {
      const rowAttr = square.getAttribute('data-row');
      const colAttr = square.getAttribute('data-col');

      if (rowAttr === null || colAttr === null) {
        square.textContent = '';
        return;
      }

      const row = parseInt(rowAttr, 10);
      const col = parseInt(colAttr, 10);

      if (isNaN(row) || isNaN(col)) {
        square.textContent = '';
        return;
      }

      if (row < 0 || row > 7 || col < 0 || col > 7) {
        square.textContent = '';
        return;
      }

      const boardRow = board[row];
      if (!boardRow) {
        square.textContent = '';
        return;
      }

      const piece = boardRow[col];
      if (piece === null || piece === undefined) {
        square.textContent = '';
      } else {
        square.textContent = pieceToUnicode(piece);
      }
    });
  } else {
    // Fallback: iterate by row/col index using children or data attributes
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const squareIndex = row * 8 + col;
        const square = boardElement.children[squareIndex] as HTMLElement | undefined;

        if (!square) {
          continue;
        }

        const boardRow = board[row];
        if (!boardRow) {
          square.textContent = '';
          continue;
        }

        const piece = boardRow[col];
        if (piece === null || piece === undefined) {
          square.textContent = '';
        } else {
          square.textContent = pieceToUnicode(piece);
        }
      }
    }
  }
}