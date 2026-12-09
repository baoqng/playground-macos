// bloom-deps:
import { Board, PieceColor, GameState } from '../types';
import { isKingInCheck } from './isKingInCheck';
import { getLegalMoves } from '../moves/getLegalMoves';

export function detectStalemate(
  board: Board,
  color: PieceColor,
  state: GameState
): boolean {
  if (!board || board.length !== 8 || board.some(row => !row || row.length !== 8)) {
    throw new Error('board is not an 8×8 array');
  }
  if (color !== 'white' && color !== 'black') {
    throw new Error("color is not 'white' or 'black'");
  }
  if (state === null || state === undefined) {
    throw new Error('state is null or undefined');
  }

  if (isKingInCheck(board, color)) {
    return false;
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.color === color) {
        const legalMoves = getLegalMoves(board, { row, col }, state);
        if (legalMoves.length > 0) {
          return false;
        }
      }
    }
  }

  return true;
}