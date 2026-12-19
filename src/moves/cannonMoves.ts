// bloom-deps:
import { Piece, Position } from '../types';

export function getCannonMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const { row, col } = pos;
  const piece = board[row][col];

  if (!piece || piece.type !== 'cannon') {
    return [];
  }

  const cannonColor = piece.color;
  const destinations: Position[] = [];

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
      const target = board[r][c];

      if (!foundScreen) {
        if (target === null) {
          // Non-capture move: empty cell before screen
          destinations.push({ row: r, col: c });
        } else {
          // This piece becomes the screen; do not add it as a destination
          foundScreen = true;
        }
      } else {
        // After finding the screen, skip empty cells
        if (target !== null) {
          // First occupied cell after the screen
          if (target.color !== cannonColor) {
            // Enemy piece: capture
            destinations.push({ row: r, col: c });
          }
          // Friendly piece: stop, no capture added
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return destinations;
}