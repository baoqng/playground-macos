// bloom-deps:
import { Piece, Position, Color } from '../types';

export function getGeneralMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color
): Position[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const palaceBounds = color === 'red'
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
    const newRow = pos.row + dr;
    const newCol = pos.col + dc;

    if (
      newRow < palaceBounds.rowMin ||
      newRow > palaceBounds.rowMax ||
      newCol < palaceBounds.colMin ||
      newCol > palaceBounds.colMax
    ) {
      continue;
    }

    const occupant = board[newRow][newCol];
    if (occupant === null || occupant.color !== color) {
      result.push({ row: newRow, col: newCol });
    }
  }

  return result;
}