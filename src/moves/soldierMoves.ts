// bloom-deps:
import { Piece, Position, Color } from '../types';

export function getSoldierMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color
): Position[] {
  const { row, col } = pos;

  // If pos is outside board bounds, return empty array
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const moves: Position[] = [];

  const isValidDest = (r: number, c: number): boolean => {
    if (r < 0 || r > 9 || c < 0 || c > 8) return false;
    const target = board[r][c];
    if (target === null) return true;
    return target.color !== color;
  };

  if (color === 'red') {
    // Red moves toward row 0 (upward)
    // Forward: row - 1
    if (isValidDest(row - 1, col)) {
      moves.push({ row: row - 1, col });
    }
    // After crossing river: row <= 4, can also move sideways
    if (row <= 4) {
      if (isValidDest(row, col - 1)) {
        moves.push({ row, col: col - 1 });
      }
      if (isValidDest(row, col + 1)) {
        moves.push({ row, col: col + 1 });
      }
    }
  } else {
    // Black moves toward row 9 (downward)
    // Forward: row + 1
    if (isValidDest(row + 1, col)) {
      moves.push({ row: row + 1, col });
    }
    // After crossing river: row >= 5, can also move sideways
    if (row >= 5) {
      if (isValidDest(row, col - 1)) {
        moves.push({ row, col: col - 1 });
      }
      if (isValidDest(row, col + 1)) {
        moves.push({ row, col: col + 1 });
      }
    }
  }

  return moves;
}