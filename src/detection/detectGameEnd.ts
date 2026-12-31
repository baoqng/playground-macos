// bloom-deps:
import { Board, Color, Position } from '../types';
import { isInCheck } from './isInCheck';
import { findGeneral } from '../moves/findGeneral';
import { getAllLegalMoves } from '../moves/allLegalMoves';

export function detectGameEnd(
  board: Board,
  activeColor: Color
): {
  isCheckmate: boolean;
  isStalemate: boolean;
  isCheck: boolean;
  checkedGeneralPos: Position | null;
  winner: Color | null;
} {
  const isCheck = isInCheck(board, activeColor);

  let checkedGeneralPos: Position | null = null;
  if (isCheck) {
    checkedGeneralPos = findGeneral(board, activeColor);
  }

  const legalMoves = getAllLegalMoves(board, activeColor);
  const hasNoLegalMoves = legalMoves.length === 0;

  const opponent: Color = activeColor === 'red' ? 'black' : 'red';

  if (hasNoLegalMoves && isCheck) {
    return {
      isCheck: true,
      checkedGeneralPos,
      isCheckmate: true,
      isStalemate: false,
      winner: opponent,
    };
  }

  if (hasNoLegalMoves && !isCheck) {
    return {
      isCheck: false,
      checkedGeneralPos: null,
      isCheckmate: false,
      isStalemate: true,
      winner: null,
    };
  }

  return {
    isCheck,
    checkedGeneralPos,
    isCheckmate: false,
    isStalemate: false,
    winner: null,
  };
}