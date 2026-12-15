// bloom-deps:
import { BoardState, Position } from '../types';

export function getChariotMoves(board: BoardState, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'chariot') {
    return [];
  }

  const results: Position[] = [];

  const directions: Array<{ dr: number; dc: number }> = [
    { dr: -1, dc: 0 }, // up
    { dr: 1, dc: 0 },  // down
    { dr: 0, dc: -1 }, // left
    { dr: 0, dc: 1 },  // right
  ];

  for (const { dr, dc } of directions) {
    let n = 1;
    while (true) {
      const tR = pos.row + dr * n;
      const tC = pos.col + dc * n;

      if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
        break;
      }

      const target = board[tR][tC];

      if (target === null) {
        results.push({ row: tR, col: tC });
        n++;
      } else if (target.color !== piece.color) {
        results.push({ row: tR, col: tC });
        break;
      } else {
        break;
      }
    }
  }

  return results;
}