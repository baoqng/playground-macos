// bloom-deps:
import { Board, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKnightMoves(
  board: Board,
  pos: { row: number; col: number },
  color: Color
): Move[] {
  const moves: Move[] = [];

  const offsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];

  for (const [dRow, dCol] of offsets) {
    const toRow = pos.row + dRow;
    const toCol = pos.col + dCol;

    if (!isInBounds(toRow, toCol)) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    if (targetPiece !== null && targetPiece !== undefined && targetPiece.color === color) {
      continue;
    }

    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to: { row: toRow, col: toCol },
    };

    moves.push(move);
  }

  return moves;
}