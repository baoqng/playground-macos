// bloom-deps:
import type { Piece, Position, Move } from '../types';
import { isInBounds } from '../boardUtils';
import { isElephantBlocked } from '../validation/isElephantBlocked';

export function generateElephantMoves(board: (Piece | null)[][], pos: Position): Move[] {
  try {
    const piece = board[pos.row]?.[pos.col] ?? null;

    if (piece === null) {
      return [];
    }

    const color = piece.color;

    const deltas: [number, number][] = [
      [-2, -2],
      [-2, +2],
      [+2, -2],
      [+2, +2],
    ];

    const moves: Move[] = [];

    for (const [dr, dc] of deltas) {
      try {
        const target: Position = { row: pos.row + dr, col: pos.col + dc };

        if (!isInBounds(target)) {
          continue;
        }

        if (color === 'red' && target.row < 5) {
          continue;
        }
        if (color === 'black' && target.row > 4) {
          continue;
        }

        let blocked: boolean;
        try {
          blocked = isElephantBlocked(board, pos, target);
        } catch (blockErr) {
          console.error('isElephantBlocked error:', blockErr);
          continue;
        }

        if (blocked) {
          continue;
        }

        const targetCell = board[target.row]?.[target.col] ?? null;

        if (targetCell !== null && targetCell.color === color) {
          continue;
        }

        moves.push({ from: pos, to: target });
      } catch (innerErr) {
        console.error('Error processing elephant move delta:', innerErr);
        continue;
      }
    }

    return moves;
  } catch (err) {
    console.error('generateElephantMoves error:', err);
    return [];
  }
}