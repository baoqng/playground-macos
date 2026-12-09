// bloom-deps:
import { BoardState, Color } from '../types';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from '../moves/allLegalMoves';

export function isCheckmate(state: BoardState, color: Color): boolean {
  if (state === null || state === undefined) {
    throw new Error('state is null or undefined');
  }
  if (color === null || color === undefined) {
    throw new Error('color is null or undefined');
  }
  if (!state.board || !Array.isArray(state.board) || state.board.length !== 8) {
    throw new Error('state.board is not a valid 8×8 array structure');
  }
  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(state.board[i]) || state.board[i].length !== 8) {
      throw new Error('state.board is not a valid 8×8 array structure');
    }
  }

  const inCheck = isInCheck(state.board, color);
  if (!inCheck) {
    return false;
  }

  const legalMoves = getAllLegalMoves(state, color);
  return legalMoves.length === 0;
}