// bloom-deps:
import { Piece, Position } from '../types';

export function getGeneralMoves(board: (Piece | null)[][], pos: Position): Position[] {
  if (pos === null || pos === undefined) {
    return [];
  }

  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  if (!piece || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const offsets: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const result: Position[] = [];

  for (const [dRow, dCol] of offsets) {
    const newRow = row + dRow;
    const newCol = col + dCol;

    if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
      continue;
    }

    if (newRow < palaceRowMin || newRow > palaceRowMax || newCol < palaceColMin || newCol > palaceColMax) {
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