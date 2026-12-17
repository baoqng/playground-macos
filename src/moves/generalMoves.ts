// bloom-deps:
import { BoardGrid, Position, Color } from '../types';

export function getGeneralMoves(board: BoardGrid, pos: Position, color: Color): Position[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const palaceBounds =
    color === 'red'
      ? { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 }
      : { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 };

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

    if (
      newRow < palaceBounds.rowMin ||
      newRow > palaceBounds.rowMax ||
      newCol < palaceBounds.colMin ||
      newCol > palaceBounds.colMax
    ) {
      continue;
    }

    const target = board[newRow][newCol];
    if (target !== null && target.color === color) {
      continue;
    }

    result.push({ row: newRow, col: newCol });
  }

  return result;
}