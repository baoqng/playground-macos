// bloom-deps:
import { Board } from './types';
import { findGeneral } from './findGeneral';

export function isFlyingGenerals(board: Board): boolean {
  const redGeneral = findGeneral(board, 'red');
  if (redGeneral === null) return false;

  const blackGeneral = findGeneral(board, 'black');
  if (blackGeneral === null) return false;

  if (redGeneral.col !== blackGeneral.col) return false;

  const col = redGeneral.col;
  const minRow = Math.min(redGeneral.row, blackGeneral.row);
  const maxRow = Math.max(redGeneral.row, blackGeneral.row);

  for (let r = minRow + 1; r < maxRow; r++) {
    if (board[r][col] !== null) return false;
  }

  return true;
}