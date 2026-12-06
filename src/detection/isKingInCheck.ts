// bloom-deps:
import { Board, Color } from '../types';
import { isSquareAttacked } from './isSquareAttacked';

export function isKingInCheck(board: Board, color: Color): boolean {
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('Board must be an 8x8 array');
  }
  for (let row = 0; row < 8; row++) {
    if (!Array.isArray(board[row]) || board[row].length !== 8) {
      throw new Error('Board must be an 8x8 array');
    }
  }

  let kingRow = -1;
  let kingCol = -1;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece !== undefined) {
        if (piece.type === 'king' && piece.color === color) {
          kingRow = row;
          kingCol = col;
        }
      }
    }
  }

  if (kingRow === -1 || kingCol === -1) {
    throw new Error(`Cannot locate ${color} king on the board`);
  }

  const opponentColor: Color = color === 'white' ? 'black' : 'white';

  return isSquareAttacked(board, { row: kingRow, col: kingCol }, opponentColor);
}