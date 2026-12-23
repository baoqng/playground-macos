import { Board, Position } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Position[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Must be a general
  if (!piece || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;

  // Define palace boundaries
  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  // If the general is currently outside the palace, return no moves
  if (
    row < palaceRowMin ||
    row > palaceRowMax ||
    col < palaceColMin ||
    col > palaceColMax
  ) {
    return [];
  }

  // Cardinal directions
  const directions: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const result: Position[] = [];

  for (const [dr, dc] of directions) {
    const newRow = row + dr;
    const newCol = col + dc;

    // Check palace boundaries
    if (
      newRow < palaceRowMin ||
      newRow > palaceRowMax ||
      newCol < palaceColMin ||
      newCol > palaceColMax
    ) {
      continue;
    }

    // Check destination occupancy
    const dest = board[newRow][newCol];
    if (dest === null || dest.color !== color) {
      result.push({ row: newRow, col: newCol });
    }
  }

  return result;
}