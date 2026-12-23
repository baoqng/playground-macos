// bloom-deps:
import { Board, Position } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Position[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Must be a soldier
  if (piece === null || piece.type !== 'soldier') {
    return [];
  }

  const color = piece.color;
  const candidates: Position[] = [];

  if (color === 'red') {
    // Red soldiers advance by decreasing row
    // Before river: row > 4 (rows 5-9)
    // After river: row <= 4 (rows 0-4)
    if (row > 4) {
      // Before river: only forward
      candidates.push({ row: row - 1, col });
    } else {
      // After river: forward + sideways
      candidates.push({ row: row - 1, col });
      candidates.push({ row, col: col - 1 });
      candidates.push({ row, col: col + 1 });
    }
  } else {
    // Black soldiers advance by increasing row
    // Before river: row < 5 (rows 0-4)
    // After river: row >= 5 (rows 5-9)
    if (row < 5) {
      // Before river: only forward
      candidates.push({ row: row + 1, col });
    } else {
      // After river: forward + sideways
      candidates.push({ row: row + 1, col });
      candidates.push({ row, col: col - 1 });
      candidates.push({ row, col: col + 1 });
    }
  }

  // Filter by bounds and capture rules
  return candidates.filter(({ row: destRow, col: destCol }) => {
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
      return false;
    }
    const target = board[destRow][destCol];
    if (target === null) {
      return true;
    }
    return target.color !== color;
  });
}