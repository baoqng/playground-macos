// bloom-deps:
import { Board, Position, Color, Move } from './types';
import { getRawMoves } from './moves/getRawMoves';
import { isMoveLegal } from './isMoveLegal';

export function getLegalMoves(board: Board, pos: Position, activeColor: Color): Move[] {
  try {
    if (
      pos.row < 0 ||
      pos.row > 9 ||
      pos.col < 0 ||
      pos.col > 8
    ) {
      return [];
    }

    let piece: ReturnType<typeof board[0][0]>;
    try {
      piece = board[pos.row][pos.col];
    } catch {
      return [];
    }

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.color !== activeColor) {
      return [];
    }

    const rawMoves = getRawMoves(board, pos);

    return rawMoves.filter(move => isMoveLegal(board, move, activeColor));
  } catch {
    return [];
  }
}