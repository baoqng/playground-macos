// bloom-deps:
import { BoardState, Position } from '../types';

export function getElephantMoves(board: BoardState, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;
  const results: Position[] = [];

  const diagonals: Array<[number, number]> = [
    [-2, -2],
    [-2, +2],
    [+2, -2],
    [+2, +2],
  ];

  for (const [dRow, dCol] of diagonals) {
    const tR = pos.row + dRow;
    const tC = pos.col + dCol;

    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    const eyeR = pos.row + dRow / 2;
    const eyeC = pos.col + dCol / 2;

    if (board[eyeR][eyeC] !== null) {
      continue;
    }

    if (color === 'black' && tR > 4) {
      continue;
    }

    if (color === 'red' && tR < 5) {
      continue;
    }

    const target = board[tR][tC];
    if (target === null || target.color !== color) {
      results.push({ row: tR, col: tC });
    }
  }

  return results;
}