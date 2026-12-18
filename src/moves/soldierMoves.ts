// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getSoldierMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  if (piece === null || piece.type !== 'soldier') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const isValidTarget = (tRow: number, tCol: number): boolean => {
    if (tRow < 0 || tRow > 9 || tCol < 0 || tCol > 8) {
      return false;
    }
    const target = board[tRow][tCol];
    return target === null || target.color !== color;
  };

  const addMove = (tRow: number, tCol: number): void => {
    if (isValidTarget(tRow, tCol)) {
      moves.push({ from: { row, col }, to: { row: tRow, col: tCol } });
    }
  };

  if (color === 'red') {
    // Red moves toward row 0 (upward)
    // Before crossing river: row 5-9, can only move forward (row - 1)
    // After crossing river: row 0-4, can move forward and sideways
    addMove(row - 1, col);
    if (row >= 0 && row <= 4) {
      // Crossed river
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  } else {
    // Black moves toward row 9 (downward)
    // Before crossing river: row 0-4, can only move forward (row + 1)
    // After crossing river: row 5-9, can move forward and sideways
    addMove(row + 1, col);
    if (row >= 5 && row <= 9) {
      // Crossed river
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  }

  return moves;
}