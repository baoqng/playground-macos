// bloom-deps:
import { Move, Board, Position } from './types';

export function computeEnPassantTarget(move: Move, board: Board): Position | null {
  const piece = board[move.from.row][move.from.col];

  if (piece === null) {
    return null;
  }

  if (piece.type !== 'pawn') {
    return null;
  }

  if (
    piece.color === 'white' &&
    move.from.row === 6 &&
    move.to.row === 4 &&
    move.from.col === move.to.col
  ) {
    return { row: 5, col: move.from.col };
  }

  if (
    piece.color === 'black' &&
    move.from.row === 1 &&
    move.to.row === 3 &&
    move.from.col === move.to.col
  ) {
    return { row: 2, col: move.from.col };
  }

  return null;
}