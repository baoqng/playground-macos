// bloom-deps:
import { Board, Position, Move, RED_PALACE, BLACK_PALACE } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;
  const palace = color === 'red' ? RED_PALACE : BLACK_PALACE;

  const directions: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    const toRow = pos.row + dr;
    const toCol = pos.col + dc;

    if (
      toRow < palace.rowMin ||
      toRow > palace.rowMax ||
      toCol < palace.colMin ||
      toCol > palace.colMax
    ) {
      continue;
    }

    const target = board[toRow][toCol];

    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}