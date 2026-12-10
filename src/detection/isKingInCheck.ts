// bloom-deps:
import { Board, Color } from '../types';
import { findKing } from './findKing';
import { isSquareAttacked } from './isSquareAttacked';

export function isKingInCheck(board: Board, color: Color): boolean {
  try {
    const kingPosition = findKing(board, color);
    if (kingPosition === null || kingPosition === undefined) {
      return false;
    }
    const { row, col } = kingPosition;
    const opponent: Color = color === 'white' ? 'black' : 'white';
    try {
      return isSquareAttacked(board, row, col, opponent);
    } catch (attackError) {
      throw new Error(
        `isKingInCheck: error checking if square (${row}, ${col}) is attacked: ${attackError instanceof Error ? attackError.message : String(attackError)}`
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('isKingInCheck:')) {
      throw err;
    }
    throw new Error(
      `isKingInCheck: error determining check status for color '${color}': ${err instanceof Error ? err.message : String(err)}`
    );
  }
}