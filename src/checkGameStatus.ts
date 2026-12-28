// bloom-deps:
import { Board, Color } from './types';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from './moves/allLegalMoves';

export function checkGameStatus(
  board: Board,
  activeColor: Color
): {
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
} {
  const inCheck = isInCheck(board, activeColor);
  const allMoves = getAllLegalMoves(board, activeColor);

  if (allMoves.length === 0 && inCheck === true) {
    const winner: Color = activeColor === 'red' ? 'black' : 'red';
    return {
      isCheck: true,
      isCheckmate: true,
      isStalemate: false,
      gameOver: true,
      winner,
    };
  }

  if (allMoves.length === 0 && inCheck === false) {
    return {
      isCheck: false,
      isCheckmate: false,
      isStalemate: true,
      gameOver: true,
      winner: null,
    };
  }

  return {
    isCheck: inCheck,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    winner: null,
  };
}