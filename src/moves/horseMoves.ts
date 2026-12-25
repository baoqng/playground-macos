// bloom-deps:
import { Board, Position, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position): Move[] {
  const { row: R, col: C } = pos;

  // Guard: pos must be in bounds
  if (R < 0 || R > 9 || C < 0 || C > 8) {
    return [];
  }

  // Guard: cell must contain a horse
  const piece = board[R][C];
  if (piece === null || piece.type !== 'horse') {
    return [];
  }

  const horseColor = piece.color;

  // Define the 8 candidate moves as [blockRow, blockCol, targetRow, targetCol]
  const candidates: [number, number, number, number][] = [
    // Blocking leg up [R-1][C], targets [R-2][C-1] and [R-2][C+1]
    [R - 1, C, R - 2, C - 1],
    [R - 1, C, R - 2, C + 1],
    // Blocking leg down [R+1][C], targets [R+2][C-1] and [R+2][C+1]
    [R + 1, C, R + 2, C - 1],
    [R + 1, C, R + 2, C + 1],
    // Blocking leg left [R][C-1], targets [R-1][C-2] and [R+1][C-2]
    [R, C - 1, R - 1, C - 2],
    [R, C - 1, R + 1, C - 2],
    // Blocking leg right [R][C+1], targets [R-1][C+2] and [R+1][C+2]
    [R, C + 1, R - 1, C + 2],
    [R, C + 1, R + 1, C + 2],
  ];

  const moves: Move[] = [];

  for (const [bR, bC, tR, tC] of candidates) {
    // Step 1: Check blocking leg bounds
    if (bR < 0 || bR > 9 || bC < 0 || bC > 8) {
      continue;
    }

    // Step 2: Check blocking leg is empty
    if (board[bR][bC] !== null) {
      continue;
    }

    // Step 3: Check target bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Step 4: Friendly-capture exclusion
    const targetCell = board[tR][tC];
    if (targetCell !== null) {
      // Horse color is valid ('red' or 'black')
      if (horseColor === 'red' || horseColor === 'black') {
        // Exclude if target has same color as horse
        if (targetCell.color === horseColor) {
          continue;
        }
        // Otherwise include (enemy or unresolvable occupying color)
      }
      // If horse color is unresolvable, include regardless of occupying piece color
    }

    moves.push({
      from: pos,
      to: { row: tR, col: tC },
    });
  }

  return moves;
}