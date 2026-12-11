// bloom-deps:
import { Board } from './types';
import { findGeneral } from './findGeneral';

export function isGeneralsFacing(board: Board): boolean {
  try {
    const redGeneral = findGeneral(board, 'red');
    const blackGeneral = findGeneral(board, 'black');

    if (redGeneral === null || blackGeneral === null) {
      return false;
    }

    if (redGeneral.col !== blackGeneral.col) {
      return false;
    }

    const col = redGeneral.col;
    const rowB = blackGeneral.row;
    const rowR = redGeneral.row;

    for (let r = rowB + 1; r <= rowR - 1; r++) {
      try {
        const cell = board[r][col];
        if (cell !== null) {
          return false;
        }
      } catch (cellError) {
        return false;
      }
    }

    return true;
  } catch (error) {
    return false;
  }
}