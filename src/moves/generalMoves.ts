// bloom-deps:
import { Board, Position } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (piece === null) {
    throw new Error('No piece at the given position');
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  const result: Position[] = [];

  for (const [dr, dc] of directions) {
    const newRow = pos.row + dr;
    const newCol = pos.col + dc;

    if (
      newRow < palaceRowMin ||
      newRow > palaceRowMax ||
      newCol < palaceColMin ||
      newCol > palaceColMax
    ) {
      continue;
    }

    const target = board[newRow][newCol];
    if (target === null || target.color !== color) {
      result.push({ row: newRow, col: newCol });
    }
  }

  return result;
}