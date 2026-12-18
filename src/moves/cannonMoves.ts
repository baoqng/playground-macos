// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getCannonMoves(board: (Piece | null)[][], pos: Position): Move[] {
  try {
    // Validate preconditions; return [] if violated
    if (!board || !pos) return [];
    if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) return [];
    if (!Array.isArray(board) || board.length !== 10) return [];
    for (let r = 0; r < 10; r++) {
      if (!Array.isArray(board[r]) || board[r].length !== 9) return [];
    }
    const cannon = board[pos.row][pos.col];
    if (cannon === null || cannon === undefined) return [];
    if (cannon.type !== 'cannon') return [];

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
        const r = pos.row + dr * n;
        const c = pos.col + dc * n;

        // Out of bounds: stop ray
        if (r < 0 || r > 9 || c < 0 || c > 8) break;

        const cell = board[r][c];

        if (!screenFound) {
          // Phase 1
          if (cell === null) {
            moves.push({ from: pos, to: { row: r, col: c } });
          } else {
            // Occupied: this is the screen, do not add, enter Phase 2
            screenFound = true;
          }
        } else {
          // Phase 2
          if (cell === null) {
            // Skip, continue
          } else {
            // Occupied
            if (cell.color !== cannon.color) {
              // Capture move
              moves.push({ from: pos, to: { row: r, col: c } });
            }
            // Whether capture or same color, stop ray
            break;
          }
        }

        n++;
      }
    }

    return moves;
  } catch {
    return [];
  }
}