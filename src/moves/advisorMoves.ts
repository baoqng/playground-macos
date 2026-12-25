// bloom-deps:
import { Board, Position } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Position[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Validate piece exists and is an advisor
  if (!piece || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;

  // Define palace bounds based on color
  const palaceRowMin = color === 'red' ? 0 : 7;
  const palaceRowMax = color === 'red' ? 2 : 9;
  const palaceColMin = 3;
  const palaceColMax = 5;

  // Diagonal moves
  const deltas = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  const result: Position[] = [];

  for (const { dr, dc } of deltas) {
    const newRow = row + dr;
    const newCol = col + dc;

    // Check within palace bounds
    if (
      newRow < palaceRowMin ||
      newRow > palaceRowMax ||
      newCol < palaceColMin ||
      newCol > palaceColMax
    ) {
      continue;
    }

    // Check destination occupancy
    const target = board[newRow][newCol];
    if (target === null || target.color !== color) {
      result.push({ row: newRow, col: newCol });
    }
  }

  return result;
}