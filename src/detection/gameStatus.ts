// bloom-deps:
import { BoardGrid, Color } from '../types';
import { isInCheck } from './isInCheck';
import { hasAnyLegalMove } from './hasAnyLegalMove';

export function computeGameStatus(
  board: BoardGrid,
  activeColor: Color
): { isCheck: boolean; isCheckmate: boolean; isStalemate: boolean; gameOver: boolean; winner: Color | null } {
  const inCheck = isInCheck(board, activeColor);
  const hasMoves = hasAnyLegalMove(board, activeColor);

  if (inCheck && !hasMoves) {
    const winner: Color = activeColor === 'red' ? 'black' : 'red';
    return {
      isCheck: true,
      isCheckmate: true,
      isStalemate: false,
      gameOver: true,
      winner,
    };
  }

  if (!inCheck && !hasMoves) {
    return {
      isCheck: false,
      isCheckmate: false,
      isStalemate: true,
      gameOver: true,
      winner: null,
    };
  }

  if (inCheck && hasMoves) {
    return {
      isCheck: true,
      isCheckmate: false,
      isStalemate: false,
      gameOver: false,
      winner: null,
    };
  }

  return {
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    winner: null,
  };
}