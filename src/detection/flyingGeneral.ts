// bloom-deps:
import { BoardGrid } from '../types';
import { findGeneral } from './findGeneral';

export function isFlyingGeneral(board: BoardGrid): boolean {
  const rG = findGeneral(board, 'red');
  const bG = findGeneral(board, 'black');

  if (rG === null || bG === null) {
    return false;
  }

  if (rG.col !== bG.col) {
    return false;
  }

  const col = bG.col;
  const startRow = bG.row + 1;
  const endRow = rG.row - 1;

  for (let r = startRow; r <= endRow; r++) {
    if (board[r][col] !== null) {
      return false;
    }
  }

  return true;
}