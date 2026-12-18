// bloom-deps:
import { Board, Position } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  const color = piece.color;
  const candidates: Position[] = [];

  const isInBounds = (row: number, col: number): boolean =>
    row >= 0 && row <= 9 && col >= 0 && col <= 8;

  const isValidDestination = (row: number, col: number): boolean => {
    if (!isInBounds(row, col)) return false;
    const target = board[row][col];
    if (target === null) return true;
    return target.color !== color;
  };

  if (color === 'red') {
    // Red moves upward (row decreases)
    // Before river: rows 5..9 — only forward
    // After river: rows 0..4 — forward + sideways
    const forwardRow = pos.row - 1;

    if (isValidDestination(forwardRow, pos.col)) {
      candidates.push({ row: forwardRow, col: pos.col });
    }

    if (pos.row <= 4) {
      // After crossing river — sideways moves allowed
      if (isValidDestination(pos.row, pos.col - 1)) {
        candidates.push({ row: pos.row, col: pos.col - 1 });
      }
      if (isValidDestination(pos.row, pos.col + 1)) {
        candidates.push({ row: pos.row, col: pos.col + 1 });
      }
    }
  } else {
    // Black moves downward (row increases)
    // Before river: rows 0..4 — only forward
    // After river: rows 5..9 — forward + sideways
    const forwardRow = pos.row + 1;

    if (isValidDestination(forwardRow, pos.col)) {
      candidates.push({ row: forwardRow, col: pos.col });
    }

    if (pos.row >= 5) {
      // After crossing river — sideways moves allowed
      if (isValidDestination(pos.row, pos.col - 1)) {
        candidates.push({ row: pos.row, col: pos.col - 1 });
      }
      if (isValidDestination(pos.row, pos.col + 1)) {
        candidates.push({ row: pos.row, col: pos.col + 1 });
      }
    }
  }

  // Sort ascending by (row, col)
  candidates.sort((a, b) => {
    if (a.row !== b.row) return a.row - b.row;
    return a.col - b.col;
  });

  return candidates;
}