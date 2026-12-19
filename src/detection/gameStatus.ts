// bloom-deps:
import { Piece, Color } from '../types';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from '../moves/allLegalMoves';

export function detectGameStatus(
  board: (Piece | null)[][],
  lastMoveColor: Color
): { isCheck: boolean; isCheckmate: boolean; isStalemate: boolean; gameOver: boolean; winner: Color | null } {
  const opponentColor: Color = lastMoveColor === 'red' ? 'black' : 'red';

  const inCheck = isInCheck(board, opponentColor);
  const moves = getAllLegalMoves(board, opponentColor);

  if (moves.length === 0 && inCheck) {
    return {
      isCheck: true,
      isCheckmate: true,
      isStalemate: false,
      gameOver: true,
      winner: lastMoveColor,
    };
  }

  if (moves.length === 0 && !inCheck) {
    return {
      isCheck: false,
      isCheckmate: false,
      isStalemate: true,
      gameOver: true,
      winner: null,
    };
  }

  if (moves.length > 0 && inCheck) {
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