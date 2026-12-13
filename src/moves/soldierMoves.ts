// bloom-deps:
import type { Piece, Position, Move } from '../types';
import { isInBounds } from '../boardUtils';

export function generateSoldierMoves(board: (Piece | null)[][], pos: Position): Move[] {
  try {
    const piece = board[pos.row][pos.col];

    if (piece === null || piece === undefined) {
      return [];
    }

    const color = piece.color;
    const moves: Move[] = [];

    const candidateTargets: Position[] = [];

    if (color === 'red') {
      // Red moves up (row decreases)
      // Before crossing river: pos.row >= 5 (red's side)
      // After crossing river: pos.row <= 4
      if (pos.row >= 5) {
        // Before crossing: only forward (up)
        candidateTargets.push({ row: pos.row - 1, col: pos.col });
      } else {
        // After crossing: forward (up), left, right
        candidateTargets.push({ row: pos.row - 1, col: pos.col });
        candidateTargets.push({ row: pos.row, col: pos.col - 1 });
        candidateTargets.push({ row: pos.row, col: pos.col + 1 });
      }
    } else {
      // Black moves down (row increases)
      // Before crossing river: pos.row <= 4 (black's side)
      // After crossing river: pos.row >= 5
      if (pos.row <= 4) {
        // Before crossing: only forward (down)
        candidateTargets.push({ row: pos.row + 1, col: pos.col });
      } else {
        // After crossing: forward (down), left, right
        candidateTargets.push({ row: pos.row + 1, col: pos.col });
        candidateTargets.push({ row: pos.row, col: pos.col - 1 });
        candidateTargets.push({ row: pos.row, col: pos.col + 1 });
      }
    }

    for (const target of candidateTargets) {
      try {
        if (!isInBounds(target)) {
          continue;
        }

        const targetCell = board[target.row][target.col];

        if (targetCell === null || targetCell === undefined) {
          // Empty cell: valid move
          moves.push({ from: { row: pos.row, col: pos.col }, to: { row: target.row, col: target.col } });
        } else if (targetCell.color !== color) {
          // Opponent's piece: valid capture
          moves.push({ from: { row: pos.row, col: pos.col }, to: { row: target.row, col: target.col } });
        }
        // Same color: skip
      } catch (targetError) {
        // Skip invalid target on error
        continue;
      }
    }

    return moves;
  } catch (error) {
    // Return empty moves on any unexpected error
    return [];
  }
}