// bloom-deps:
import { Board, Color } from '../types';
import { isInCheck } from './isInCheck';
import { getAllLegalMovesForColor } from '../moves/getAllLegalMovesForColor';

export function checkGameOver(
  board: Board,
  colorToMove: Color
): { isCheckmate: boolean; isStalemate: boolean; isCheck: boolean } {
  const isCheck = isInCheck(board, colorToMove);
  const legalMoves = getAllLegalMovesForColor(board, colorToMove);

  if (legalMoves.length === 0 && isCheck) {
    return { isCheckmate: true, isStalemate: false, isCheck: true };
  }

  if (legalMoves.length === 0 && !isCheck) {
    return { isCheckmate: false, isStalemate: true, isCheck: false };
  }

  return { isCheckmate: false, isStalemate: false, isCheck };
}