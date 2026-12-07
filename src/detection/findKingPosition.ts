// bloom-deps:
import { Piece, Position, Color } from '../types';

export function findKingPosition(board: (Piece | null)[][], color: Color): Position {
  if (board === null || board === undefined) {
    throw new Error('Board cannot be null or undefined');
  }

  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('Board must be an 8x8 array');
  }

  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('Board must be an 8x8 array');
    }
  }

  if (color !== 'white' && color !== 'black') {
    throw new Error(`Invalid color: ${color}. Must be 'white' or 'black'`);
  }

  const positions: Position[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece !== undefined && piece.type === 'king' && piece.color === color) {
        positions.push({ row, col });
      }
    }
  }

  if (positions.length === 0) {
    throw new Error(`No ${color} king found on the board`);
  }

  if (positions.length > 1) {
    throw new Error(`Multiple ${color} kings found on the board`);
  }

  return positions[0];
}