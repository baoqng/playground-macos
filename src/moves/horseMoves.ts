// bloom-deps:
import { Board, Position } from '../types';

export function getHorseMoves(board: Board, pos: Position): Position[] {
  const { row: R, col: C } = pos;
  const piece = board[R][C];

  if (piece === null) {
    return [];
  }

  const color = piece.color;
  const moves: Position[] = [];

  const inBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const canOccupy = (r: number, c: number): boolean => {
    const target = board[r][c];
    return target === null || target.color !== color;
  };

  // Destination [R-2][C-1]: leg at [R-1][C]
  if (inBounds(R - 1, C) && board[R - 1][C] === null) {
    if (inBounds(R - 2, C - 1) && canOccupy(R - 2, C - 1)) {
      moves.push({ row: R - 2, col: C - 1 });
    }
  }

  // Destination [R-2][C+1]: leg at [R-1][C]
  if (inBounds(R - 1, C) && board[R - 1][C] === null) {
    if (inBounds(R - 2, C + 1) && canOccupy(R - 2, C + 1)) {
      moves.push({ row: R - 2, col: C + 1 });
    }
  }

  // Destination [R+2][C-1]: leg at [R+1][C]
  if (inBounds(R + 1, C) && board[R + 1][C] === null) {
    if (inBounds(R + 2, C - 1) && canOccupy(R + 2, C - 1)) {
      moves.push({ row: R + 2, col: C - 1 });
    }
  }

  // Destination [R+2][C+1]: leg at [R+1][C]
  if (inBounds(R + 1, C) && board[R + 1][C] === null) {
    if (inBounds(R + 2, C + 1) && canOccupy(R + 2, C + 1)) {
      moves.push({ row: R + 2, col: C + 1 });
    }
  }

  // Destination [R-1][C-2]: leg at [R][C-1]
  if (inBounds(R, C - 1) && board[R][C - 1] === null) {
    if (inBounds(R - 1, C - 2) && canOccupy(R - 1, C - 2)) {
      moves.push({ row: R - 1, col: C - 2 });
    }
  }

  // Destination [R-1][C+2]: leg at [R][C+1]
  if (inBounds(R, C + 1) && board[R][C + 1] === null) {
    if (inBounds(R - 1, C + 2) && canOccupy(R - 1, C + 2)) {
      moves.push({ row: R - 1, col: C + 2 });
    }
  }

  // Destination [R+1][C-2]: leg at [R][C-1]
  if (inBounds(R, C - 1) && board[R][C - 1] === null) {
    if (inBounds(R + 1, C - 2) && canOccupy(R + 1, C - 2)) {
      moves.push({ row: R + 1, col: C - 2 });
    }
  }

  // Destination [R+1][C+2]: leg at [R][C+1]
  if (inBounds(R, C + 1) && board[R][C + 1] === null) {
    if (inBounds(R + 1, C + 2) && canOccupy(R + 1, C + 2)) {
      moves.push({ row: R + 1, col: C + 2 });
    }
  }

  return moves;
}