// bloom-deps:
import { BoardState, Piece } from '../types';

export function cloneBoard(board: BoardState): BoardState {
  if (board === null || board === undefined) {
    throw new TypeError('board cannot be null or undefined');
  }

  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array structure');
  }

  return board.map((row) => {
    if (!Array.isArray(row)) {
      throw new TypeError('board must be a 2D array structure');
    }

    return row.map((cell) => {
      if (cell === null) {
        return null;
      }

      if (typeof cell !== 'object' || Array.isArray(cell)) {
        throw new TypeError('any element is neither a valid Piece object nor null');
      }

      if (!('type' in cell) || !('color' in cell)) {
        throw new TypeError('any element is neither a valid Piece object nor null');
      }

      const piece: Piece = {
        type: cell.type,
        color: cell.color,
      };

      return piece;
    });
  });
}