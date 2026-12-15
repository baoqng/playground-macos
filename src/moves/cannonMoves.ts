// bloom-deps:
import { BoardState, Position } from '../types';

export function getCannonMoves(board: BoardState, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'cannon') {
    return [];
  }

  const results: Position[] = [];
  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  for (const { dr, dc } of directions) {
    let r = pos.row + dr;
    let c = pos.col + dc;
    let foundScreen = false;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];

      if (!foundScreen) {
        if (target === null) {
          results.push({ row: r, col: c });
        } else {
          foundScreen = true;
        }
      } else {
        if (target !== null) {
          if (target.color !== piece.color) {
            results.push({ row: r, col: c });
          }
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return results;
}