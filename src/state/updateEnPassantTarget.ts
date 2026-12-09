// bloom-deps:
import { Board, Move, Position } from '../types';

export function updateEnPassantTarget(board: Board, move: Move): Position | null {
  const piece = board[move.from.row][move.from.col];

  if (!piece || piece.type !== 'pawn') {
    return null;
  }

  if (piece.color === 'white' && move.from.row === 1 && move.to.row === 3) {
    return { row: 2, col: move.from.col };
  }

  if (piece.color === 'black' && move.from.row === 6 && move.to.row === 4) {
    return { row: 5, col: move.from.col };
  }

  return null;
}