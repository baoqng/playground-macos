// bloom-deps:
import { Board, Position } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Position[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];
  if (piece === null) {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const offsets: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const candidates: Position[] = [];

  for (const [dr, dc] of offsets) {
    const newRow = row + dr;
    const newCol = col + dc;

    if (newRow < palaceRowMin || newRow > palaceRowMax) continue;
    if (newCol < palaceColMin || newCol > palaceColMax) continue;

    const target = board[newRow][newCol];
    if (target !== null && target.color === color) continue;

    candidates.push({ row: newRow, col: newCol });
  }

  return candidates;
}