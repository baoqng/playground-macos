// bloom-deps:
import { BoardState, Position, Piece } from '../types';

export function getCell(board: BoardState, pos: Position): Piece | null {
  const { row, col } = pos;
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return null;
  }
  return board[row][col];
}

export function setCell(board: BoardState, pos: Position, piece: Piece | null): void {
  const { row, col } = pos;
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return;
  }
  board[row][col] = piece;
}