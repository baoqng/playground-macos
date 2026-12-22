// bloom-deps:
import { Board, Position } from '../types';

export function getCannonMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const color = piece.color;
  const results: Position[] = [];

  const directions: Array<{ dRow: number; dCol: number }> = [
    { dRow: -1, dCol: 0 }, // up
    { dRow: 1, dCol: 0 },  // down
    { dRow: 0, dCol: -1 }, // left
    { dRow: 0, dCol: 1 },  // right
  ];

  for (const { dRow, dCol } of directions) {
    let phase = 1;
    let n = 1;

    while (true) {
      const newRow = pos.row + dRow * n;
      const newCol = pos.col + dCol * n;

      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const target = board[newRow][newCol];

      if (phase === 1) {
        if (target === null) {
          results.push({ row: newRow, col: newCol });
        } else {
          // This piece is the screen; enter Phase 2
          phase = 2;
        }
      } else {
        // Phase 2
        if (target === null) {
          // Skip empty squares in Phase 2
        } else if (target.color !== color) {
          // Opponent piece: capture it and stop
          results.push({ row: newRow, col: newCol });
          break;
        } else {
          // Own piece: stop without adding
          break;
        }
      }

      n++;
    }
  }

  return results;
}