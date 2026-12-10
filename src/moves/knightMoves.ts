// bloom-deps:
import { Piece, Position, Color, Move } from '../types';

export function getKnightMoves(board: (Piece | null)[][], pos: Position, color: Color): Move[] {
  const offsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];

  const moves: Move[] = [];

  for (const [rowOffset, colOffset] of offsets) {
    const toRow = pos.row + rowOffset;
    const toCol = pos.col + colOffset;

    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}