// bloom-deps:
import { Board, Position, PieceType } from '../types';

export function getCannonMoves(board: Board, pos: Position): Position[] {
  try {
    const { row, col } = pos;

    if (row < 0 || row > 9 || col < 0 || col > 8) {
      return [];
    }

    const piece = board[row][col];
    if (piece === null || piece === undefined) {
      return [];
    }
    if (piece.type !== PieceType.CANNON) {
      return [];
    }

    const cannonColor = piece.color;
    const results: Position[] = [];

    const directions: Array<{ dRow: number; dCol: number }> = [
      { dRow: -1, dCol: 0 },
      { dRow: 1, dCol: 0 },
      { dRow: 0, dCol: -1 },
      { dRow: 0, dCol: 1 },
    ];

    for (const { dRow, dCol } of directions) {
      try {
        let n = 1;
        let foundScreen = false;

        while (true) {
          const newRow = row + dRow * n;
          const newCol = col + dCol * n;

          if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
            break;
          }

          const cell = board[newRow][newCol];

          if (!foundScreen) {
            // Phase 1: non-capture movement
            if (cell === null || cell === undefined) {
              results.push({ row: newRow, col: newCol });
            } else {
              // Found a screen piece — do not add, enter phase 2
              foundScreen = true;
            }
          } else {
            // Phase 2: capture over screen
            if (cell === null || cell === undefined) {
              // Empty cell after screen — skip, continue
            } else {
              // Occupied cell after screen
              if (cell.color !== cannonColor) {
                // Enemy piece — capture is valid
                results.push({ row: newRow, col: newCol });
              }
              // Whether enemy or friendly, stop this direction
              break;
            }
          }

          n++;
        }
      } catch (directionError) {
        // Log but continue processing other directions
        console.error(
          `Error processing direction (${dRow}, ${dCol}) for cannon at (${row}, ${col}):`,
          directionError
        );
      }
    }

    return results;
  } catch (error) {
    console.error(
      `Error in getCannonMoves for position (${pos?.row}, ${pos?.col}):`,
      error
    );
    return [];
  }
}