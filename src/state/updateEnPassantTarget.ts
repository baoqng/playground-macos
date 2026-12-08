// bloom-deps:
import { Move, Board, Position } from '../types';

export function updateEnPassantTarget(move: Move, board: Board): Position | null {
  const piece = board[move.to.row][move.to.col];

  if (!piece || piece.type !== 'pawn') {
    return null;
  }

  if (piece.color === 'white' && move.from.row === 1 && move.to.row === 3) {
    return { row: 2, col: move.to.col };
  }

  if (piece.color === 'black' && move.from.row === 6 && move.to.row === 4) {
    return { row: 5, col: move.to.col };
  }

  return null;
}