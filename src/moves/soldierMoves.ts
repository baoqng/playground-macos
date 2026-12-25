// bloom-deps:
import { Board, Position } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Position[] {
  if (pos == null || board == null) return [];

  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) return [];

  if (!board[row] || board[row][col] == null) return [];

  const piece = board[row][col];
  if (!piece || piece.type !== 'soldier') return [];

  const color = piece.color;
  const opponent: string = color === 'red' ? 'black' : 'red';

  const isInBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const canMoveTo = (r: number, c: number): boolean => {
    if (!isInBounds(r, c)) return false;
    const target = board[r][c];
    if (target === null) return true;
    return target.color === opponent;
  };

  const moves: Position[] = [];

  if (color === 'red') {
    // Red advances by increasing row
    const forwardRow = row + 1;
    if (canMoveTo(forwardRow, col)) {
      moves.push({ row: forwardRow, col });
    }
    // After crossing river (row >= 5), can also move sideways
    if (row >= 5) {
      if (canMoveTo(row, col - 1)) {
        moves.push({ row, col: col - 1 });
      }
      if (canMoveTo(row, col + 1)) {
        moves.push({ row, col: col + 1 });
      }
    }
  } else {
    // Black advances by decreasing row
    const forwardRow = row - 1;
    if (canMoveTo(forwardRow, col)) {
      moves.push({ row: forwardRow, col });
    }
    // After crossing river (row <= 4), can also move sideways
    if (row <= 4) {
      if (canMoveTo(row, col - 1)) {
        moves.push({ row, col: col - 1 });
      }
      if (canMoveTo(row, col + 1)) {
        moves.push({ row, col: col + 1 });
      }
    }
  }

  return moves;
}