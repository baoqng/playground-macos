// bloom-deps:
import { Board, Position } from '../types';

export function getChariotMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const results: Position[] = [];

  const directions = [
    { dRow: -1, dCol: 0 }, // Up
    { dRow: 1, dCol: 0 },  // Down
    { dRow: 0, dCol: -1 }, // Left
    { dRow: 0, dCol: 1 },  // Right
  ];

  for (const { dRow, dCol } of directions) {
    let n = 1;
    while (true) {
      const r = pos.row + dRow * n;
      const c = pos.col + dCol * n;

      if (r < 0 || r > 9 || c < 0 || c > 8) {
        break;
      }

      const target = board[r][c];
      if (target === null) {
        results.push({ row: r, col: c });
      } else if (target.color !== piece.color) {
        results.push({ row: r, col: c });
        break;
      } else {
        break;
      }

      n++;
    }
  }

  return results;
}