// bloom-deps:
import { Piece, Color } from '../types';
import { findKingPosition } from './findKingPosition';
import { isSquareAttacked } from './isSquareAttacked';

export function isKingInCheck(board: (Piece | null)[][], color: Color): boolean {
  if (!board || board.length !== 8) {
    throw new Error('Board must be an 8×8 2D array');
  }
  for (let r = 0; r < 8; r++) {
    if (!board[r] || board[r].length !== 8) {
      throw new Error('Board must be an 8×8 2D array');
    }
  }

  if (color !== 'white' && color !== 'black') {
    throw new Error(`Invalid color: ${color}`);
  }

  const kingPosition = findKingPosition(board, color);

  const opponentColor: Color = color === 'white' ? 'black' : 'white';

  return isSquareAttacked(board, kingPosition, opponentColor);
}