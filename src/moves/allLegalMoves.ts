// bloom-deps:
import { BoardState, Move } from '../types';
import { getLegalMoves } from './legalMoves';

export function getAllLegalMoves(state: BoardState): Move[] {
  if (state === null || state === undefined) {
    throw new Error('state is null or undefined');
  }

  if (!Array.isArray(state.board)) {
    throw new Error('state.board is not an 8×8 array structure');
  }

  if (state.board.length !== 8) {
    throw new Error('state.board is not an 8×8 array structure');
  }

  for (let row = 0; row < 8; row++) {
    if (!Array.isArray(state.board[row]) || state.board[row].length !== 8) {
      throw new Error('state.board is not an 8×8 array structure');
    }
  }

  const validColors = ['white', 'black'];
  if (!validColors.includes(state.activeColor as string)) {
    throw new Error('state.activeColor is not a valid Color enum value');
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const cell = state.board[row][col];
      if (cell !== null && cell !== undefined) {
        if (typeof cell !== 'object' || !('type' in cell) || !('color' in cell)) {
          throw new Error('state.board contains non-Piece, non-null values');
        }
      } else if (cell !== null) {
        throw new Error('state.board contains non-Piece, non-null values');
      }
    }
  }

  const allMoves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = state.board[row][col];
      if (piece !== null && piece.color === state.activeColor) {
        const position = { row, col };
        const moves = getLegalMoves(state, position);
        allMoves.push(...moves);
      }
    }
  }

  return allMoves;
}