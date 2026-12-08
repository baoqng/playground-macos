// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKnightMoves(
  board: (Piece | null)[][],
  position: Position,
  color: Color
): Move[] {
  const knightOffsets: [number, number][] = [
    [-2, -1],
    [-2, +1],
    [-1, -2],
    [-1, +2],
    [+1, -2],
    [+1, +2],
    [+2, -1],
    [+2, +1],
  ];

  const moves: Move[] = [];

  for (const [dRow, dCol] of knightOffsets) {
    const toRow = position.row + dRow;
    const toCol = position.col + dCol;

    if (!isInBounds(toRow, toCol)) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row: position.row, col: position.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}