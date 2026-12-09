// bloom-deps:
import { Board } from '../types';
import { getPieceSymbol } from './getPieceSymbol';

export function renderPieces(board: Board, squares: HTMLElement[][]): void {
  if (!Array.isArray(board) || board.length !== 8 || !board.every(row => Array.isArray(row) && row.length === 8)) {
    throw new Error('board is not an 8×8 array structure');
  }

  if (!Array.isArray(squares) || squares.length !== 8 || !squares.every(row => Array.isArray(row) && row.length === 8)) {
    throw new Error('squares is not an 8×8 array structure');
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = squares[row][col];

      if (!(square instanceof HTMLElement)) {
        throw new Error(`squares[${row}][${col}] is not a valid HTMLElement`);
      }

      const piece = board[row][col];

      if (piece !== null && piece !== undefined) {
        square.textContent = getPieceSymbol(piece);
        square.classList.add('piece');
      } else {
        square.textContent = '';
        square.classList.remove('piece');
      }
    }
  }
}