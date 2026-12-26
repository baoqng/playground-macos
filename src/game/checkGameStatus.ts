// bloom-deps:
import { Board, Color } from '../types';
import { isInCheck } from '../board/isInCheck';
import { getAllLegalMoves } from '../moves/allLegalMoves';

export function checkGameStatus(board: Board, activeColor: Color): { isCheck: boolean; isCheckmate: boolean; isStalemate: boolean } {
  const inCheck = isInCheck(board, activeColor);
  const legalMoves = getAllLegalMoves(board, activeColor);
  const hasLegalMoves = legalMoves.length > 0;

  let isCheckmate = false;
  let isStalemate = false;

  if (!hasLegalMoves) {
    if (inCheck) {
      isCheckmate = true;
    } else {
      isStalemate = true;
    }
  }

  return {
    isCheck: inCheck,
    isCheckmate,
    isStalemate,
  };
}