// bloom-deps:
import { Board, Position } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const color = piece.color;
  const candidates: Position[] = [];

  if (color === 'red') {
    // Red soldier moves forward (row decreases)
    // Before crossing river: pos.row >= 5
    // After crossing river: pos.row <= 4
    const forwardRow = pos.row - 1;
    candidates.push({ row: forwardRow, col: pos.col });

    if (pos.row <= 4) {
      // Crossed the river, can also move sideways
      candidates.push({ row: pos.row, col: pos.col - 1 });
      candidates.push({ row: pos.row, col: pos.col + 1 });
    }
  } else {
    // Black soldier moves forward (row increases)
    // Before crossing river: pos.row <= 4
    // After crossing river: pos.row >= 5
    const forwardRow = pos.row + 1;
    candidates.push({ row: forwardRow, col: pos.col });

    if (pos.row >= 5) {
      // Crossed the river, can also move sideways
      candidates.push({ row: pos.row, col: pos.col - 1 });
      candidates.push({ row: pos.row, col: pos.col + 1 });
    }
  }

  // Filter: within bounds and not occupied by own piece
  return candidates.filter(({ row, col }) => {
    if (row < 0 || row > 9 || col < 0 || col > 8) {
      return false;
    }
    const target = board[row][col];
    if (target !== null && target.color === color) {
      return false;
    }
    return true;
  });
}