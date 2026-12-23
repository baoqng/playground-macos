// bloom-deps:
import { Board, Position } from '../types';

export function getCannonMoves(board: Board, pos: Position): Position[] {
  const { row, col } = pos;

  // Validate pos is in bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at pos is a cannon
  const piece = board[row][col];
  if (!piece || piece.type !== 'cannon') {
    return [];
  }

  const results: Position[] = [];

  const directions = [
    { dr: -1, dc: 0 }, // up
    { dr: 1, dc: 0 },  // down
    { dr: 0, dc: -1 }, // left
    { dr: 0, dc: 1 },  // right
  ];

  for (const { dr, dc } of directions) {
    let screenFound = false;

    for (let n = 1; ; n++) {
      const r = row + dr * n;
      const c = col + dc * n;

      // Stop if out of bounds
      if (r < 0 || r > 9 || c < 0 || c > 8) {
        break;
      }

      const target = board[r][c];

      if (!screenFound) {
        // Phase 1: before screen
        if (target === null) {
          // Empty square: add as non-capturing move
          results.push({ row: r, col: c });
        } else {
          // Occupied piece becomes the screen; do not add it
          screenFound = true;
        }
      } else {
        // Phase 2: after screen
        if (target === null) {
          // Skip empty squares
          continue;
        } else {
          // Occupied piece
          if (target.color !== piece.color) {
            // Opposite color: capture and stop
            results.push({ row: r, col: c });
          }
          // Same color or after capture: stop ray
          break;
        }
      }
    }
  }

  return results;
}