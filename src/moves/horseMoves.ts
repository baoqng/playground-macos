import { Piece, Position, Color } from '../types';

export function getHorseMoves(board: (Piece | null)[][], pos: Position, color: Color): Position[] {
  const { row: R, col: C } = pos;

  // Return empty array if pos is outside board bounds
  if (R < 0 || R > 9 || C < 0 || C > 8) {
    return [];
  }

  const inBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const isBlockerClear = (r: number, c: number): boolean =>
    inBounds(r, c) && board[r][c] === null;

  const isDestinationValid = (r: number, c: number): boolean => {
    if (!inBounds(r, c)) return false;
    const piece = board[r][c];
    return piece === null || piece.color !== color;
  };

  const moves: Position[] = [];

  // Up blocker: [R-1][C]
  if (isBlockerClear(R - 1, C)) {
    // Destination [R-2][C-1], horse eye at [R-1][C-1]
    if (isBlockerClear(R - 1, C - 1) && isDestinationValid(R - 2, C - 1)) {
      moves.push({ row: R - 2, col: C - 1 });
    }
    // Destination [R-2][C+1], horse eye at [R-1][C+1]
    if (isBlockerClear(R - 1, C + 1) && isDestinationValid(R - 2, C + 1)) {
      moves.push({ row: R - 2, col: C + 1 });
    }
  }

  // Down blocker: [R+1][C]
  if (isBlockerClear(R + 1, C)) {
    // Destination [R+2][C-1], horse eye at [R+1][C-1]
    if (isBlockerClear(R + 1, C - 1) && isDestinationValid(R + 2, C - 1)) {
      moves.push({ row: R + 2, col: C - 1 });
    }
    // Destination [R+2][C+1], horse eye at [R+1][C+1]
    if (isBlockerClear(R + 1, C + 1) && isDestinationValid(R + 2, C + 1)) {
      moves.push({ row: R + 2, col: C + 1 });
    }
  }

  // Left blocker: [R][C-1]
  if (isBlockerClear(R, C - 1)) {
    // Destination [R-1][C-2], horse eye at [R-1][C-1]
    if (isBlockerClear(R - 1, C - 1) && isDestinationValid(R - 1, C - 2)) {
      moves.push({ row: R - 1, col: C - 2 });
    }
    // Destination [R+1][C-2], horse eye at [R+1][C-1]
    if (isBlockerClear(R + 1, C - 1) && isDestinationValid(R + 1, C - 2)) {
      moves.push({ row: R + 1, col: C - 2 });
    }
  }

  // Right blocker: [R][C+1]
  if (isBlockerClear(R, C + 1)) {
    // Destination [R-1][C+2], horse eye at [R-1][C+1]
    if (isBlockerClear(R - 1, C + 1) && isDestinationValid(R - 1, C + 2)) {
      moves.push({ row: R - 1, col: C + 2 });
    }
    // Destination [R+1][C+2], horse eye at [R+1][C+1]
    if (isBlockerClear(R + 1, C + 1) && isDestinationValid(R + 1, C + 2)) {
      moves.push({ row: R + 1, col: C + 2 });
    }
  }

  return moves;
}