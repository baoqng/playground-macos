// bloom-deps:
import { BoardGrid, Position, Color } from '../types';

export function getSoldierMoves(board: BoardGrid, pos: Position, color: Color): Position[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const isEnemy = (r: number, c: number): boolean => {
    const piece = board[r][c];
    return piece !== null && piece.color !== color;
  };

  const isValidDest = (r: number, c: number): boolean => {
    if (r < 0 || r > 9 || c < 0 || c > 8) return false;
    const piece = board[r][c];
    if (piece === null) return true;
    return piece.color !== color;
  };

  const moves: Position[] = [];

  if (color === 'red') {
    const crossedRiver = row <= 4;

    // Forward move (decreasing row)
    if (isValidDest(row - 1, col)) {
      moves.push({ row: row - 1, col });
    }

    // Sideways moves only after crossing the river
    if (crossedRiver) {
      if (isValidDest(row, col - 1)) {
        moves.push({ row, col: col - 1 });
      }
      if (isValidDest(row, col + 1)) {
        moves.push({ row, col: col + 1 });
      }
    }
  } else {
    const crossedRiver = row >= 5;

    // Forward move (increasing row)
    if (isValidDest(row + 1, col)) {
      moves.push({ row: row + 1, col });
    }

    // Sideways moves only after crossing the river
    if (crossedRiver) {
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