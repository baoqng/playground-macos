// bloom-deps:
import { Piece, Position } from '../types';
import { isInBounds } from './isInBounds';

export function getPieceAt(board: (Piece | null)[][], pos: Position): Piece | null {
  if (!isInBounds(pos)) {
    return null;
  }
  return board[pos.row][pos.col];
}