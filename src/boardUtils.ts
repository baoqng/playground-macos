// bloom-deps:
import type { Piece, Position } from './types';
import { INITIAL_BOARD } from './types';

export function isInBounds(pos: Position): boolean {
  if (pos == null) return false;
  return pos.row >= 0 && pos.row <= 9 && pos.col >= 0 && pos.col <= 8;
}

export function cloneBoard(board: (Piece | null)[][]): (Piece | null)[][] {
  if (board == null) return null as unknown as (Piece | null)[][];
  return board.map((row) =>
    row.map((cell) => {
      if (cell == null) return null;
      return { color: cell.color, type: cell.type };
    })
  );
}

export function createInitialBoard(): (Piece | null)[][] {
  return cloneBoard(INITIAL_BOARD);
}

export function getCell(board: (Piece | null)[][], pos: Position): Piece | null {
  if (board == null) return null;
  if (pos == null) return null;
  if (!isInBounds(pos)) return null;
  return board[pos.row][pos.col];
}

export function setCell(board: (Piece | null)[][], pos: Position, piece: Piece | null): void {
  if (board == null) return;
  if (pos == null) return;
  if (!isInBounds(pos)) return;
  board[pos.row][pos.col] = piece;
}