// bloom-deps:
import { Piece, Color, Move } from '../types';

export function getCannonMoves(
  board: (Piece | null)[][],
  row: number,
  col: number,
  color: Color
): Move[] {
  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece
  const piece = board[row][col];
  if (!piece || piece.type !== 'cannon' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  // Four orthogonal rays: up, down, left, right
  const rays: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of rays) {
    let phase = 1; // Phase 1: before screen

    for (let n = 1; ; n++) {
      const r = row + dr * n;
      const c = col + dc * n;

      // Check bounds
      if (r < 0 || r > 9 || c < 0 || c > 8) {
        break;
      }

      const cell = board[r][c];

      if (phase === 1) {
        if (cell === null) {
          // Non-capture move
          moves.push({ from: { row, col }, to: { row: r, col: c } });
        } else {
          // Any piece becomes the screen; enter phase 2
          phase = 2;
        }
      } else {
        // Phase 2: after screen
        if (cell === null) {
          // Skip empty cells
          continue;
        } else if (cell.color !== color) {
          // Capture enemy piece
          moves.push({ from: { row, col }, to: { row: r, col: c } });
          break;
        } else {
          // Same color piece: stop ray
          break;
        }
      }
    }
  }

  return moves;
}