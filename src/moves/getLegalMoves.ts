import { Board, Position, GameState, Move } from '../types';
import { getPseudoLegalMoves } from './getPseudoLegalMoves';
import { applyMove } from '../state/applyMove';
import { isKingInCheck } from '../detection/isKingInCheck';

export function getLegalMoves(board: Board, pos: Position, state: GameState): Move[] {
  if (board === null || board === undefined) {
    throw new Error('board is null or undefined');
  }
  if (state === null || state === undefined) {
    throw new Error('state is null or undefined');
  }
  if (pos === null || pos === undefined) {
    throw new Error('pos is null or undefined');
  }

  const pseudoLegalMoves = getPseudoLegalMoves(board, pos, state);
  const legalMoves: Move[] = [];

  for (const move of pseudoLegalMoves) {
    // Ensure the source square actually has a piece before applying the move
    if (board[move.from.row][move.from.col] === null) {
      continue;
    }
    try {
      const resultingBoard = applyMove(board, move);
      if (!isKingInCheck(resultingBoard, state.currentTurn)) {
        legalMoves.push(move);
      }
    } catch (e) {
      // If applyMove throws (e.g. due to null piece), skip this move
      continue;
    }
  }

  return legalMoves;
}