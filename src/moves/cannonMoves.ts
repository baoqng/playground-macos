// bloom-deps:
import { Piece, Position, Color } from '../types';

export function getCannonMoves(board: (Piece | null)[][], pos: Position, color: Color): Position[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const moves: Position[] = [];

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = col + dc;
    let foundScreen = false;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r][c];

      if (!foundScreen) {
        // Phase 1: before screen
        if (cell === null) {
          moves.push({ row: r, col: c });
        } else {
          // This cell is the screen; don't add it, enter Phase 2
          foundScreen = true;
        }
      } else {
        // Phase 2: after screen
        if (cell === null) {
          // Skip null cells after screen
        } else {
          // Occupied cell after screen
          if (cell.color !== color) {
            // Opposite color: capture move
            moves.push({ row: r, col: c });
          }
          // Same color or opposite color: stop scanning this ray
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}