// bloom-deps:
import { Board, Position } from '../types';

export function getHorseMoves(board: Board, pos: Position): Position[] {
  const { row, col } = pos;
  const piece = board[row][col];

  if (piece === null || piece === undefined) {
    return [];
  }

  if (piece.type !== 'horse') {
    return [];
  }

  const color = piece.color;
  const results: Position[] = [];

  const isInBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const isFriendly = (r: number, c: number): boolean => {
    const target = board[r][c];
    return target !== null && target !== undefined && target.color === color;
  };

  // Up direction: blocking leg at [row-1][col]
  if (isInBounds(row - 1, col) && board[row - 1][col] === null) {
    // Destinations: [row-2][col-1] and [row-2][col+1]
    if (isInBounds(row - 2, col - 1) && !isFriendly(row - 2, col - 1)) {
      results.push({ row: row - 2, col: col - 1 });
    }
    if (isInBounds(row - 2, col + 1) && !isFriendly(row - 2, col + 1)) {
      results.push({ row: row - 2, col: col + 1 });
    }
  }

  // Down direction: blocking leg at [row+1][col]
  if (isInBounds(row + 1, col) && board[row + 1][col] === null) {
    // Destinations: [row+2][col-1] and [row+2][col+1]
    if (isInBounds(row + 2, col - 1) && !isFriendly(row + 2, col - 1)) {
      results.push({ row: row + 2, col: col - 1 });
    }
    if (isInBounds(row + 2, col + 1) && !isFriendly(row + 2, col + 1)) {
      results.push({ row: row + 2, col: col + 1 });
    }
  }

  // Left direction: blocking leg at [row][col-1]
  if (isInBounds(row, col - 1) && board[row][col - 1] === null) {
    // Destinations: [row-1][col-2] and [row+1][col-2]
    if (isInBounds(row - 1, col - 2) && !isFriendly(row - 1, col - 2)) {
      results.push({ row: row - 1, col: col - 2 });
    }
    if (isInBounds(row + 1, col - 2) && !isFriendly(row + 1, col - 2)) {
      results.push({ row: row + 1, col: col - 2 });
    }
  }

  // Right direction: blocking leg at [row][col+1]
  if (isInBounds(row, col + 1) && board[row][col + 1] === null) {
    // Destinations: [row-1][col+2] and [row+1][col+2]
    if (isInBounds(row - 1, col + 2) && !isFriendly(row - 1, col + 2)) {
      results.push({ row: row - 1, col: col + 2 });
    }
    if (isInBounds(row + 1, col + 2) && !isFriendly(row + 1, col + 2)) {
      results.push({ row: row + 1, col: col + 2 });
    }
  }

  return results;
}