// bloom-deps:
import type { Piece, Position, Move } from '../types';
import { isInBounds } from '../boardUtils';

export function generateCannonMoves(board: (Piece | null)[][], pos: Position): Move[] {
  try {
    const cannon = board[pos.row]?.[pos.col];
    if (cannon === null || cannon === undefined) {
      return [];
    }

    const cannonColor = cannon.color;
    const moves: Move[] = [];

    const directions: [number, number][] = [
      [-1, 0], // up
      [1, 0],  // down
      [0, -1], // left
      [0, 1],  // right
    ];

    for (const [dr, dc] of directions) {
      try {
        let screenFound = false;

        for (let n = 1; n <= 10; n++) {
          const newRow = pos.row + dr * n;
          const newCol = pos.col + dc * n;
          const newPos: Position = { row: newRow, col: newCol };

          if (!isInBounds(newPos)) {
            break;
          }

          const cell = board[newRow]?.[newCol] ?? null;

          if (!screenFound) {
            // Phase 1: non-capture movement
            if (cell === null) {
              moves.push({ from: { row: pos.row, col: pos.col }, to: newPos });
            } else {
              // Occupied: this is the screen, switch to phase 2
              screenFound = true;
            }
          } else {
            // Phase 2: capture after jumping screen
            if (cell === null) {
              // Empty: skip, cannot land here
              continue;
            } else {
              // Occupied
              if (cell.color !== cannonColor) {
                // Opposite color: valid capture
                moves.push({ from: { row: pos.row, col: pos.col }, to: newPos });
              }
              // Same or opposite color: stop in either case
              break;
            }
          }
        }
      } catch (directionError) {
        // Log and continue with other directions
        console.error(`Error processing direction [${dr}, ${dc}] for cannon at (${pos.row}, ${pos.col}):`, directionError);
      }
    }

    return moves;
  } catch (error) {
    console.error(`Error generating cannon moves for position (${pos.row}, ${pos.col}):`, error);
    return [];
  }
}