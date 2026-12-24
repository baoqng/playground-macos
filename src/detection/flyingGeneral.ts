// bloom-deps:
import { Piece } from '../types';
import { findGeneral } from './findGeneral';

export function isFlyingGeneralViolation(board: (Piece | null)[][]): boolean {
  const redPos = findGeneral(board, 'red');
  const blackPos = findGeneral(board, 'black');

  if (redPos === null || blackPos === null) {
    return false;
  }

  if (redPos.col !== blackPos.col) {
    return false;
  }

  const col = redPos.col;
  const minRow = Math.min(redPos.row, blackPos.row);
  const maxRow = Math.max(redPos.row, blackPos.row);

  for (let i = minRow + 1; i < maxRow; i++) {
    if (board[i][col] !== null) {
      return false;
    }
  }

  return true;
}