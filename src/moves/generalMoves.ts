// bloom-deps:
import { Piece, Position } from '../types';

export function getGeneralMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;
  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const offsets: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const result: Position[] = [];

  for (const [dr, dc] of offsets) {
    const tRow = pos.row + dr;
    const tCol = pos.col + dc;

    if (tRow < 0 || tRow > 9 || tCol < 0 || tCol > 8) {
      continue;
    }

    if (tRow < palaceRowMin || tRow > palaceRowMax || tCol < palaceColMin || tCol > palaceColMax) {
      continue;
    }

    const target = board[tRow][tCol];
    if (target !== null && target.color === color) {
      continue;
    }

    result.push({ row: tRow, col: tCol });
  }

  return result;
}