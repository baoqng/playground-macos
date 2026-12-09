// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';
import { getPieceAt } from '../utils/getPieceAt';

const KNIGHT_OFFSETS: [number, number][] = [
  [-2, -1], [-2, 1],
  [-1, -2], [-1, 2],
  [1, -2],  [1, 2],
  [2, -1],  [2, 1],
];

export function getKnightMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color
): Move[] {
  const moves: Move[] = [];

  for (const [rowOffset, colOffset] of KNIGHT_OFFSETS) {
    const to: Position = {
      row: pos.row + rowOffset,
      col: pos.col + colOffset,
    };

    if (!isInBounds(to)) {
      continue;
    }

    const targetPiece = getPieceAt(board, to);

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: pos,
      to,
    });
  }

  return moves;
}