// bloom-deps:
import { BoardGrid, Position, Color } from '../types';

export function getCannonMoves(board: BoardGrid, pos: Position, color: Color): Position[] {
  const { row: R, col: C } = pos;

  if (R < 0 || R > 9 || C < 0 || C > 8) {
    return [];
  }

  const destinations: Position[] = [];

  const directions: Array<{ dRow: number; dCol: number }> = [
    { dRow: -1, dCol: 0 }, // up
    { dRow: 1, dCol: 0 },  // down
    { dRow: 0, dCol: -1 }, // left
    { dRow: 0, dCol: 1 },  // right
  ];

  for (const { dRow, dCol } of directions) {
    let n = 1;
    let foundScreen = false;

    while (true) {
      const newRow = R + dRow * n;
      const newCol = C + dCol * n;

      // Check bounds
      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const cell = board[newRow][newCol];

      if (!foundScreen) {
        // Phase 1: scanning for empty cells or first occupied cell (screen)
        if (cell === null) {
          destinations.push({ row: newRow, col: newCol });
        } else {
          // Found the screen piece — do not include it, switch to phase 2
          foundScreen = true;
        }
      } else {
        // Phase 2: looking for the first occupied cell after the screen
        if (cell !== null) {
          // Found the second occupied cell
          if (cell.color !== color) {
            // Enemy piece — capture
            destinations.push({ row: newRow, col: newCol });
          }
          // Friendly piece — do not include
          // Either way, stop this ray
          break;
        }
        // Empty cell in phase 2 — continue scanning
      }

      n++;
    }
  }

  return destinations;
}