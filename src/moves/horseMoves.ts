// bloom-deps:
import { BoardGrid, Position, Color } from '../types';

export function getHorseMoves(board: BoardGrid, pos: Position, color: Color): Position[] {
  const { row: R, col: C } = pos;

  // If pos is out of bounds, return empty array
  if (R < 0 || R > 9 || C < 0 || C > 8) {
    return [];
  }

  const moves: Position[] = [];

  const isInBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const isFriendly = (r: number, c: number): boolean => {
    const piece = board[r][c];
    return piece !== null && piece.color === color;
  };

  const tryAdd = (destRow: number, destCol: number) => {
    if (isInBounds(destRow, destCol) && !isFriendly(destRow, destCol)) {
      moves.push({ row: destRow, col: destCol });
    }
  };

  // 1. [R-2][C-1] blocked if board[R-1][C] is not null
  if (isInBounds(R - 1, C) && board[R - 1][C] === null) {
    tryAdd(R - 2, C - 1);
  }

  // 2. [R-2][C+1] blocked if board[R-1][C] is not null
  if (isInBounds(R - 1, C) && board[R - 1][C] === null) {
    tryAdd(R - 2, C + 1);
  }

  // 3. [R+2][C-1] blocked if board[R+1][C] is not null
  if (isInBounds(R + 1, C) && board[R + 1][C] === null) {
    tryAdd(R + 2, C - 1);
  }

  // 4. [R+2][C+1] blocked if board[R+1][C] is not null
  if (isInBounds(R + 1, C) && board[R + 1][C] === null) {
    tryAdd(R + 2, C + 1);
  }

  // 5. [R-1][C-2] blocked if board[R][C-1] is not null
  if (isInBounds(R, C - 1) && board[R][C - 1] === null) {
    tryAdd(R - 1, C - 2);
  }

  // 6. [R-1][C+2] blocked if board[R][C+1] is not null
  if (isInBounds(R, C + 1) && board[R][C + 1] === null) {
    tryAdd(R - 1, C + 2);
  }

  // 7. [R+1][C-2] blocked if board[R][C-1] is not null
  if (isInBounds(R, C - 1) && board[R][C - 1] === null) {
    tryAdd(R + 1, C - 2);
  }

  // 8. [R+1][C+2] blocked if board[R][C+1] is not null
  if (isInBounds(R, C + 1) && board[R][C + 1] === null) {
    tryAdd(R + 1, C + 2);
  }

  return moves;
}