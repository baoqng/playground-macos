// bloom-deps:
import { Board, Color, Position } from './types';
import { isInCheck } from './isInCheck';
import { findGeneral } from './findGeneral';
import { getAllLegalMoves } from './getAllLegalMoves';

export function computeGameStatus(
  board: Board,
  activeColor: Color
): {
  isCheck: boolean;
  checkedGeneralPos: Position | null;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
} {
  const opponentColor: Color = activeColor === 'red' ? 'black' : 'red';

  const inCheck = isInCheck(board, activeColor);
  const legalMoves = getAllLegalMoves(board, activeColor);
  const hasLegalMoves = legalMoves.length > 0;

  if (inCheck && !hasLegalMoves) {
    const generalPos = findGeneral(board, activeColor);
    return {
      isCheck: true,
      checkedGeneralPos: generalPos,
      isCheckmate: true,
      isStalemate: false,
      gameOver: true,
      winner: opponentColor,
    };
  }

  if (!inCheck && !hasLegalMoves) {
    return {
      isCheck: false,
      checkedGeneralPos: null,
      isCheckmate: false,
      isStalemate: true,
      gameOver: true,
      winner: null,
    };
  }

  if (inCheck && hasLegalMoves) {
    const generalPos = findGeneral(board, activeColor);
    return {
      isCheck: true,
      checkedGeneralPos: generalPos,
      isCheckmate: false,
      isStalemate: false,
      gameOver: false,
      winner: null,
    };
  }

  return {
    isCheck: false,
    checkedGeneralPos: null,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    winner: null,
  };
}