// bloom-deps:
import { Piece, Position } from '../types';

export function getAdvisorMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;

  const palaceBounds = color === 'red'
    ? { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 }
    : { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 };

  const diagonalOffsets = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

  const result: Position[] = [];

  for (const [dr, dc] of diagonalOffsets) {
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

    const target = board[newRow][newCol];

    if (target !== null && target.color === color) {
      continue;
    }

    result.push({ row: newRow, col: newCol });
  }

  return result;
}