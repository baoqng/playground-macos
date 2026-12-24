// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Validate position is on board
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at position
  const piece = board[row][col];
  if (piece === null || piece.type !== 'soldier' || piece.color !== color) {
    return [];
  }

  const candidates: Position[] = [];

  if (color === 'red') {
    // Red moves upward (decreasing row)
    if (row >= 5) {
      // Before crossing river: only forward
      candidates.push({ row: row - 1, col });
    } else {
      // After crossing river: forward, left, right
      candidates.push({ row: row - 1, col });
      candidates.push({ row, col: col - 1 });
      candidates.push({ row, col: col + 1 });
    }
  } else {
    // Black moves downward (increasing row)
    if (row <= 4) {
      // Before crossing river: only forward
      candidates.push({ row: row + 1, col });
    } else {
      // After crossing river: forward, left, right
      candidates.push({ row: row + 1, col });
      candidates.push({ row, col: col - 1 });
      candidates.push({ row, col: col + 1 });
    }
  }

  const moves: Move[] = [];

  for (const to of candidates) {
    // Check bounds
    if (to.row < 0 || to.row > 9 || to.col < 0 || to.col > 8) {
      continue;
    }

    // Check target cell
    const target = board[to.row][to.col];
    if (target === null || target.color !== color) {
      moves.push({ from: { row, col }, to });
    }
  }

  return moves;
}