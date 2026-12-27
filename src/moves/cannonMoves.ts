// bloom-deps:
import { Board, Position, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Validate piece exists and is a cannon
  if (piece === null || piece.type !== 'cannon') {
    return [];
  }

  const moves: Move[] = [];
  const color = piece.color;

  // Four cardinal directions: [rowDelta, colDelta]
  const directions = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let screenFound = false;
    let r = row + dr;
    let c = col + dc;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];

      if (!screenFound) {
        // Phase 1: no screen found yet
        if (target === null) {
          // Empty cell: add as non-capture move
          moves.push({ from: { row, col }, to: { row: r, col: c } });
        } else {
          // Any piece becomes the screen; do NOT add as move
          screenFound = true;
        }
      } else {
        // Phase 2: screen found
        if (target === null) {
          // Skip empty cells
        } else if (target.color !== color) {
          // Opponent piece: add as capture move, then stop this ray
          moves.push({ from: { row, col }, to: { row: r, col: c } });
          break;
        } else {
          // Friendly piece: stop this ray without adding
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}