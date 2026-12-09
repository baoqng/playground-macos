// bloom-deps:
import { Piece, Square, Color, Move } from '../types';

export function getKnightMoves(
  board: (Piece | null)[][],
  from: Square,
  color: Color
): Move[] {
  const offsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];

  const moves: Move[] = [];

  for (const [dRow, dCol] of offsets) {
    const toRow = from.row + dRow;
    const toCol = from.col + dCol;

    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      continue;
    }

    const target = board[toRow][toCol];

    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row: from.row, col: from.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}