// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';
import { getPieceAt } from '../utils/getPieceAt';

export function getKingBasicMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color
): Move[] {
  const directions = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  const moves: Move[] = [];

  for (const dir of directions) {
    const to: Position = {
      row: pos.row + dir.row,
      col: pos.col + dir.col,
    };

    if (!isInBounds(to)) {
      continue;
    }

    const occupant = getPieceAt(board, to);

    if (occupant !== null && occupant.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to,
    });
  }

  return moves;
}