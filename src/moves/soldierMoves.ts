// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at position
  const piece = board[row][col];
  if (piece === null || piece.type !== 'soldier' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const isInBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const isValidTarget = (r: number, c: number): boolean => {
    if (!isInBounds(r, c)) return false;
    const target = board[r][c];
    return target === null || target.color !== color;
  };

  const addMove = (toRow: number, toCol: number): void => {
    if (isValidTarget(toRow, toCol)) {
      moves.push({ from: pos, to: { row: toRow, col: toCol } });
    }
  };

  if (color === 'red') {
    if (row >= 5) {
      // Before crossing the river: can only move forward (toward row 0)
      addMove(row - 1, col);
    } else {
      // After crossing the river: forward + lateral
      addMove(row - 1, col);
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  } else {
    // color === 'black'
    if (row <= 4) {
      // Before crossing the river: can only move forward (toward row 9)
      addMove(row + 1, col);
    } else {
      // After crossing the river: forward + lateral
      addMove(row + 1, col);
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  }

  return moves;
}