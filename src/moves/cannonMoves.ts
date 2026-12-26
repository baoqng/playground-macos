// bloom-deps:

import { Board, Position, Move } from '../types';

type CannonMove = { from: Position; to: Position; capture: boolean };

export function getCannonMoves(board: Board, pos: Position): Move[] {
  const result: CannonMove[] = [];

  // Guard: out of bounds
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return result as unknown as Move[];
  }

  const piece = board[pos.row][pos.col];

  // Guard: null or not a cannon
  if (piece === null || piece.type !== 'cannon') {
    return result as unknown as Move[];
  }

  const cannonColor = piece.color;
  const R = pos.row;
  const C = pos.col;

  const directions: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  for (const [dR, dC] of directions) {
    let N = 1;
    let inPhase2 = false;

    while (true) {
      const targetRow = R + N * dR;
      const targetCol = C + N * dC;

      // Out of bounds check
      if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
        break;
      }

      const targetCell = board[targetRow][targetCol];

      if (!inPhase2) {
        // Phase 1: non-capture sliding
        if (targetCell === null) {
          result.push({
            from: { row: R, col: C },
            to: { row: targetRow, col: targetCol },
            capture: false
          });
          N++;
        } else {
          // Any piece found — this is the screen. Enter Phase 2.
          inPhase2 = true;
          N++;
        }
      } else {
        // Phase 2: looking for capture after screen
        if (targetCell === null) {
          // Skip empty cells
          N++;
        } else if (targetCell.color !== cannonColor) {
          // Opposite color — capture!
          result.push({
            from: { row: R, col: C },
            to: { row: targetRow, col: targetCol },
            capture: true
          });
          break;
        } else {
          // Same color — stop ray, no move added
          break;
        }
      }
    }
  }

  return result as unknown as Move[];
}