// bloom-deps:
import type { Piece } from '../types';
import { findGeneral } from './findGeneral';

export function isFlyingGeneral(board: (Piece | null)[][]): boolean {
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
    const minRow = Math.min(redGeneral.row, blackGeneral.row) + 1;
    const maxRow = Math.max(redGeneral.row, blackGeneral.row) - 1;

    for (let row = minRow; row <= maxRow; row++) {
      try {
        if (board[row] === undefined || board[row] === null) {
          continue;
        }
        if (board[row][col] !== null && board[row][col] !== undefined) {
          return false;
        }
      } catch (rowError) {
        // If we can't access a row, treat it as no piece there
        continue;
      }
    }

    return true;
  } catch (error) {
    // If anything goes wrong scanning the board, conservatively return false
    return false;
  }
}