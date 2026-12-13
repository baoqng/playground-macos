// bloom-deps:
import type { Piece, Position, Move } from '../types';
import { isInPalace } from '../validation/isInPalace';

export function generateAdvisorMoves(board: (Piece | null)[][], pos: Position): Move[] {
  try {
    const piece = board[pos.row]?.[pos.col] ?? null;
    if (piece === null) {
      return [];
    }

    const color = piece.color;
    const moves: Move[] = [];

    const deltas = [
      { dr: -1, dc: -1 },
      { dr: -1, dc: 1 },
      { dr: 1, dc: -1 },
      { dr: 1, dc: 1 },
    ];

    for (const { dr, dc } of deltas) {
      try {
        const target: Position = { row: pos.row + dr, col: pos.col + dc };

        if (!isInPalace(target, color)) {
          continue;
        }

        const targetCell = board[target.row]?.[target.col] ?? null;

        if (targetCell !== null && targetCell.color === color) {
          continue;
        }

        moves.push({ from: { row: pos.row, col: pos.col }, to: target });
      } catch (innerErr) {
        console.error('Error evaluating advisor move delta:', innerErr);
      }
    }

    return moves;
  } catch (err) {
    console.error('Error in generateAdvisorMoves:', err);
    return [];
  }
}