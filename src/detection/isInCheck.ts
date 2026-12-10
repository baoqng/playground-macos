// bloom-deps:
import { Board, Color } from '../types';
import { isSquareAttacked } from './isSquareAttacked';

export function isInCheck(board: Board, color: Color): boolean {
  const opponentColor: Color = color === 'white' ? 'black' : 'white';

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'king' && piece.color === color) {
        return isSquareAttacked(board, { row, col }, opponentColor);
      }
    }
  }

  return false;
}