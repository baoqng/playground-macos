// bloom-deps:
import { BoardState, Color, Position } from '../types';

export function findKingPosition(board: BoardState, color: Color): Position | null {
  try {
    if (!board || !Array.isArray(board)) {
      return null;
    }

    for (let row = 0; row < board.length; row++) {
      const rowArray = board[row];
      if (!rowArray || !Array.isArray(rowArray)) {
        continue;
      }
      for (let col = 0; col < rowArray.length; col++) {
        const piece = rowArray[col];
        if (piece !== null && piece !== undefined) {
          if (piece.type === 'king' && piece.color === color) {
            return { row, col };
          }
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Error finding king position:', error);
    return null;
  }
}