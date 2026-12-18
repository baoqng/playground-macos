// bloom-deps:
import { Board, Position, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  const color = piece.color;
  const { row, col } = pos;
  const moves: Move[] = [];

  const isInBounds = (r: number, c: number): boolean => {
    return r >= 0 && r <= 9 && c >= 0 && c <= 8;
  };

  const isValidTarget = (r: number, c: number): boolean => {
    if (!isInBounds(r, c)) {
      return false;
    }
    const target = board[r][c];
    if (target === null) {
      return true;
    }
    return target.color !== color;
  };

  const addMoveIfValid = (r: number, c: number): void => {
    if (isValidTarget(r, c)) {
      moves.push({ from: { row, col }, to: { row: r, col: c } });
    }
  };

  if (color === 'red') {
    if (row >= 5) {
      // Before crossing the river: can only move forward (decrease row)
      addMoveIfValid(row - 1, col);
    } else {
      // After crossing the river: forward, left, right
      addMoveIfValid(row - 1, col);
      addMoveIfValid(row, col - 1);
      addMoveIfValid(row, col + 1);
    }
  } else {
    // color === 'black'
    if (row <= 4) {
      // Before crossing the river: can only move forward (increase row)
      addMoveIfValid(row + 1, col);
    } else {
      // After crossing the river: forward, left, right
      addMoveIfValid(row + 1, col);
      addMoveIfValid(row, col - 1);
      addMoveIfValid(row, col + 1);
    }
  }

  return moves;
}