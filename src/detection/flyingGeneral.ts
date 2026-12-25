// bloom-deps:
import { Board } from '../types';
import { findGeneralPosition } from './findGeneral';

export function isFlyingGeneral(board: Board): boolean {
  try {
    const blackGen = findGeneralPosition(board, 'black');
    const redGen = findGeneralPosition(board, 'red');

    if (blackGen === null || redGen === null) {
      return false;
    }

    if (blackGen.col !== redGen.col) {
      return false;
    }

    const col = blackGen.col;
    const startRow = blackGen.row + 1;
    const endRow = redGen.row - 1;

    for (let n = startRow; n <= endRow; n++) {
      if (board[n][col] !== null) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}