// bloom-deps:
import { BoardGrid, Position, Color } from '../types';

export function getAdvisorMoves(board: BoardGrid, pos: Position, color: Color): Position[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const palaceBounds =
    color === 'red'
      ? { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 }
      : { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 };

  const diagonals: Position[] = [
    { row: row - 1, col: col - 1 },
    { row: row - 1, col: col + 1 },
    { row: row + 1, col: col - 1 },
    { row: row + 1, col: col + 1 },
  ];

  const result: Position[] = [];

  for (const dest of diagonals) {
    if (
      dest.row < palaceBounds.rowMin ||
      dest.row > palaceBounds.rowMax ||
      dest.col < palaceBounds.colMin ||
      dest.col > palaceBounds.colMax
    ) {
      continue;
    }

    const occupant = board[dest.row][dest.col];
    if (occupant !== null && occupant.color === color) {
      continue;
    }

    result.push(dest);
  }

  return result;
}