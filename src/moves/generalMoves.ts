// bloom-deps:
import { Board, Position, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Validate pos bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Must be a general
  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;

  // Determine palace bounds
  const palace = color === 'red'
    ? { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 }
    : { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 };

  // Cardinal directions: up, down, left, right
  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of directions) {
    const tRow = row + dr;
    const tCol = col + dc;

    // Check palace bounds
    if (
      tRow < palace.rowMin || tRow > palace.rowMax ||
      tCol < palace.colMin || tCol > palace.colMax
    ) {
      continue;
    }

    // Check target cell: must be empty or opponent's piece
    const target = board[tRow][tCol];
    if (target === null || target.color !== color) {
      moves.push({
        from: { row, col },
        to: { row: tRow, col: tCol },
      });
    }
  }

  return moves;
}