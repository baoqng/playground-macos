// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at position
  const piece = board[row][col];
  if (piece === null || piece.type !== 'advisor' || piece.color !== color) {
    return [];
  }

  // Define palace constraints per color
  const palaceRows = color === 'red' ? [7, 8, 9] : [0, 1, 2];
  const palaceCols = [3, 4, 5];

  // Diagonal directions
  const directions = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of directions) {
    const tR = row + dr;
    const tC = col + dc;

    // Must be within palace
    if (!palaceRows.includes(tR) || !palaceCols.includes(tC)) {
      continue;
    }

    // Destination must be empty or occupied by opponent
    const target = board[tR][tC];
    if (target === null || target.color !== color) {
      moves.push({
        from: pos,
        to: { row: tR, col: tC },
      });
    }
  }

  return moves;
}