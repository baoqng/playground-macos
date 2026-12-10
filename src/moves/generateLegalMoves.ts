// bloom-deps:
import { BoardState, Move } from '../types';
import { generatePseudoLegalMoves } from './generatePseudoLegalMoves';
import { applyMove } from './applyMove';
import { isKingInCheck } from '../detection/isKingInCheck';

export function generateLegalMoves(state: BoardState): Move[] {
  const pseudoLegalMoves = generatePseudoLegalMoves(state);
  const legalMoves: Move[] = [];

  for (const move of pseudoLegalMoves) {
    const newState = applyMove(state, move);
    if (!isKingInCheck(newState.board, state.activeColor)) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}