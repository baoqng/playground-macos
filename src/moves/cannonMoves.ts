// bloom-deps:
import { Board, Position, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Return empty if no piece or not a cannon
  if (!piece || piece.type !== 'cannon') {
    return [];
  }

  const moves: Move[] = [];
  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let screenFound = false;
    let n = 1;

    while (true) {
      const newRow = row + dr * n;
      const newCol = col + dc * n;

      // Check bounds
      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const target = board[newRow][newCol];

      if (!screenFound) {
        // Phase 1: before screen
        if (target === null) {
          // Empty cell: add non-capture move
          moves.push({
            from: { row, col },
            to: { row: newRow, col: newCol },
            captured: null,
          });
        } else {
          // Occupied cell: becomes the screen, do not add move, enter phase 2
          screenFound = true;
        }
      } else {
        // Phase 2: after screen
        if (target === null) {
          // Skip empty cells
        } else {
          // Occupied cell
          if (target.color !== piece.color) {
            // Opponent piece: capture move
            moves.push({
              from: { row, col },
              to: { row: newRow, col: newCol },
              captured: target,
            });
          }
          // Own color or opponent: stop in either case
          break;
        }
      }

      n++;
    }
  }

  return moves;
}