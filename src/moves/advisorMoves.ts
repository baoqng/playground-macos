// bloom-deps:
import { BoardState, Position } from '../types';

export function getAdvisorMoves(board: BoardState, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const offsets: [number, number][] = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  const result: Position[] = [];

  for (const [dr, dc] of offsets) {
    const tR = pos.row + dr;
    const tC = pos.col + dc;

    if (tR < palaceRowMin || tR > palaceRowMax) continue;
    if (tC < palaceColMin || tC > palaceColMax) continue;

    const target = board[tR][tC];
    if (target === null || target.color !== color) {
      result.push({ row: tR, col: tC });
    }
  }

  return result;
}