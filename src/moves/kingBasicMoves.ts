// bloom-deps:
import { Board, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKingBasicMoves(
  board: Board,
  pos: { row: number; col: number },
  color: Color
): Move[] {
  const moves: Move[] = [];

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

  for (const dir of directions) {
    const toRow = pos.row + dir.row;
    const toCol = pos.col + dir.col;

    if (!isInBounds(toRow, toCol)) {
      continue;
    }

    const targetSquare = board[toRow][toCol];

    if (targetSquare !== null && targetSquare.color === color) {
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