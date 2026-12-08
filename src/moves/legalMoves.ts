// bloom-deps:
import { BoardState, Position, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from '../board/applyMove';
import { isInCheck } from '../detection/isInCheck';

export function getLegalMoves(state: BoardState, position: Position): Move[] {
  if (
    position.row < 0 ||
    position.row > 7 ||
    position.col < 0 ||
    position.col > 7
  ) {
    throw new Error(
      `Position (${position.row}, ${position.col}) is outside the 8×8 grid`
    );
  }

  if (
    !state.board ||
    state.board.length !== 8 ||
    state.board.some((row) => !row || row.length !== 8)
  ) {
    throw new Error('state.board is malformed or not 8×8');
  }

  const pseudoLegalMoves = getPseudoLegalMoves(state, position);
  const movingColor = state.activeColor;

  const legalMoves: Move[] = [];

  for (const move of pseudoLegalMoves) {
    const resultingState = applyMove(state, move);
    if (!isInCheck(resultingState.board, movingColor)) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}