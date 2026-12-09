// bloom-deps:
import { BoardState, Square, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from '../board/applyMove';
import { isInCheck } from '../detection/isInCheck';

export function getLegalMoves(state: BoardState, from: Square): Move[] {
  if (state === null || state === undefined) {
    throw new Error('state is null or undefined');
  }
  if (from === null || from === undefined) {
    throw new Error('from is null or undefined');
  }
  if (
    !Array.isArray(state.board) ||
    state.board.length !== 8 ||
    !state.board.every((row) => Array.isArray(row) && row.length === 8)
  ) {
    throw new Error('state.board is not an 8×8 array structure');
  }

  const pseudoLegalMoves = getPseudoLegalMoves(state, from);
  const activeColor = state.activeColor;

  const legalMoves: Move[] = [];

  for (const move of pseudoLegalMoves) {
    try {
      const nextState = applyMove(state, move);
      if (!isInCheck(nextState.board, activeColor)) {
        legalMoves.push(move);
      }
    } catch {
      // If applyMove throws for any reason, skip this move
    }
  }

  return legalMoves;
}