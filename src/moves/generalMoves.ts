// bloom-deps:
import { BoardState, Position } from '../types';

export function getGeneralMoves(board: BoardState, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const offsets: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const result: Position[] = [];

  for (const [dRow, dCol] of offsets) {
    const tR = pos.row + dRow;
    const tC = pos.col + dCol;

    if (tR < palaceRowMin || tR > palaceRowMax || tC < palaceColMin || tC > palaceColMax) {
      continue;
    }

    const target = board[tR][tC];
    if (target === null || target.color !== color) {
      result.push({ row: tR, col: tC });
    }
  }

  return result;
}