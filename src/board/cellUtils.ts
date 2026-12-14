// bloom-deps:
import { Board, Position, Cell } from '../types';

export function isInBounds(pos: Position): boolean {
  return pos.row >= 0 && pos.row <= 9 && pos.col >= 0 && pos.col <= 8;
}

export function getCell(board: Board, pos: Position): Cell {
  if (!isInBounds(pos)) {
    return null;
  }
  return board[pos.row][pos.col];
}

export function setCell(board: Board, pos: Position, value: Cell): void {
  if (!isInBounds(pos)) {
    return;
  }
  board[pos.row][pos.col] = value;
}