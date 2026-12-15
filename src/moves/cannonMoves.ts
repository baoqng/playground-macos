// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Check piece exists, is a cannon, and matches color
  if (piece === null || piece.type !== 'cannon' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  // Four ray directions: [rowDelta, colDelta]
  const directions: [number, number][] = [
    [-1, 0], // Up
    [1, 0],  // Down
    [0, -1], // Left
    [0, 1],  // Right
  ];

  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = col + dc;
    let hasScreen = false;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];

      if (!hasScreen) {
        // Phase 1: before screen
        if (target === null) {
          // Empty cell: add non-capture move
          moves.push({ from: pos, to: { row: r, col: c } });
        } else {
          // Occupied: this is the screen, switch to phase 2
          hasScreen = true;
        }
      } else {
        // Phase 2: after screen
        if (target === null) {
          // Skip empty cells
        } else if (target.color !== color) {
          // Opponent piece: add capture move and stop
          moves.push({ from: pos, to: { row: r, col: c } });
          break;
        } else {
          // Own piece: stop without adding
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}