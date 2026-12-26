// bloom-deps:
import { Board, Position, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Must be a soldier
  if (!piece || piece.type !== 'soldier') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const isInBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const isValidTarget = (r: number, c: number): boolean => {
    if (!isInBounds(r, c)) return false;
    const target = board[r][c];
    if (target === null) return true;
    return target.color !== color;
  };

  const addMove = (toRow: number, toCol: number): void => {
    if (isValidTarget(toRow, toCol)) {
      moves.push({ from: { row, col }, to: { row: toRow, col: toCol } });
    }
  };

  if (color === 'red') {
    // Red soldier advances by decreasing row (toward row 0)
    // Before crossing river: row in [5..9]
    // After crossing river: row in [0..4]
    if (row >= 5) {
      // Before crossing river - can only move forward (up)
      addMove(row - 1, col);
    } else {
      // After crossing river - can move forward, left, right
      addMove(row - 1, col); // forward (up)
      addMove(row, col - 1); // left
      addMove(row, col + 1); // right
    }
  } else {
    // Black soldier advances by increasing row (toward row 9)
    // Before crossing river: row in [0..4]
    // After crossing river: row in [5..9]
    if (row <= 4) {
      // Before crossing river - can only move forward (down)
      addMove(row + 1, col);
    } else {
      // After crossing river - can move forward, left, right
      addMove(row + 1, col); // forward (down)
      addMove(row, col - 1); // left
      addMove(row, col + 1); // right
    }
  }

  return moves;
}