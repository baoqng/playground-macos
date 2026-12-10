// bloom-deps:
import { Piece, Color, Position } from '../types';
import { isSquareAttacked } from './isSquareAttacked';

export function isKingInCheck(board: (Piece | null)[][], color: Color): boolean {
  let kingPos: Position | null = null;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'king' && piece.color === color) {
        kingPos = { row, col };
        break;
      }
    }
    if (kingPos !== null) {
      break;
    }
  }

  if (kingPos === null) {
    throw new Error(`King of color '${color}' not found on the board`);
  }

  const oppositeColor: Color = color === 'white' ? 'black' : 'white';

  return isSquareAttacked(board, kingPos, oppositeColor);
}