import { BoardState, Color, Square, Move } from '../types';
import { getLegalMoves } from './legalMoves';

export function getAllLegalMoves(state: BoardState, color: Color): { from: Square; moves: Move[] }[] {
  if (!Array.isArray(state.board) || state.board.length !== 8) {
    throw new Error('state.board must be an 8×8 array');
  }
  for (let row = 0; row < 8; row++) {
    if (!Array.isArray(state.board[row]) || state.board[row].length !== 8) {
      throw new Error(`state.board[${row}] must be an array of length 8`);
    }
    for (let col = 0; col < 8; col++) {
      const cell = state.board[row][col];
      if (cell !== null && cell !== undefined) {
        if (typeof cell !== 'object' || !('type' in cell) || !('color' in cell)) {
          throw new Error(`state.board[${row}][${col}] is neither null nor a valid Piece object`);
        }
      }
    }
  }

  const validColors = [Color.White, Color.Black];
  if (!validColors.includes(color)) {
    throw new Error(`color must be a valid Color enum value, got: ${color}`);
  }

  // Temporarily set activeColor to the requested color so that getLegalMoves
  // does not reject pieces of that color.
  const originalActiveColor = state.activeColor;
  state.activeColor = color;

  const result: { from: Square; moves: Move[] }[] = [];

  try {
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = state.board[row][col];
        if (piece === null || piece === undefined) {
          continue;
        }
        if (piece.color !== color) {
          continue;
        }

        const from: Square = { row, col };
        let moves: Move[];
        try {
          moves = getLegalMoves(state, from);
        } catch (err) {
          throw new Error(
            `Failed to get legal moves for piece at [${row}][${col}]: ${err instanceof Error ? err.message : String(err)}`
          );
        }

        if (moves.length > 0) {
          result.push({ from, moves });
        }
      }
    }
  } finally {
    // Restore the original activeColor so we don't mutate the caller's state permanently.
    state.activeColor = originalActiveColor;
  }

  return result;
}