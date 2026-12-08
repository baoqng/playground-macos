// bloom-deps:
import { BoardState, Color } from '../types';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from '../moves/allLegalMoves';

export function isStalemate(state: BoardState): boolean {
  if (state === null || state === undefined) {
    throw new Error('state is null or undefined');
  }

  if (!Array.isArray(state.board) || state.board.length !== 8 || !state.board.every(row => Array.isArray(row) && row.length === 8)) {
    throw new Error('state.board is not an 8×8 array');
  }

  if (state.activeColor !== Color.White && state.activeColor !== Color.Black) {
    throw new Error('state.activeColor is not a valid Color value');
  }

  const inCheck = isInCheck(state.board, state.activeColor);
  if (inCheck) {
    return false;
  }

  const legalMoves = getAllLegalMoves(state);
  return legalMoves.length === 0;
}