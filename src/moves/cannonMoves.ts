// bloom-deps:
import { Board, Position } from '../types';

export function getCannonMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const result: Position[] = [];

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let r = pos.row + dr;
    let c = pos.col + dc;
    let screenFound = false;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r][c];

      if (!screenFound) {
        // Phase 1: before screen
        if (cell === null) {
          result.push({ row: r, col: c });
        } else {
          // This piece becomes the screen; do not add it; switch to Phase 2
          screenFound = true;
        }
      } else {
        // Phase 2: after screen
        if (cell === null) {
          // skip empty cells
        } else {
          // First non-null cell after screen
          if (cell.color !== piece.color) {
            // Enemy: capture
            result.push({ row: r, col: c });
          }
          // Friendly: stop without adding
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return result;
}