// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // If pos is out of bounds, return []
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Palace bounds
  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  // The 4 diagonal candidates
  const deltas = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of deltas) {
    const toRow = row + dr;
    const toCol = col + dc;

    // Must be within palace bounds
    if (toRow < palaceRowMin || toRow > palaceRowMax) continue;
    if (toCol < palaceColMin || toCol > palaceColMax) continue;

    // Must be within board bounds
    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) continue;

    const target = board[toRow][toCol];

    // Target must be empty or occupied by opponent
    if (target !== null && target.color === color) continue;

    moves.push({
      from: { row, col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}