// bloom-deps:
import { GameState, Move } from './types';
import { applyMove } from './applyMove';
import { updateCastlingRights } from './updateCastlingRights';
import { computeEnPassantTarget } from './computeEnPassantTarget';
import { detectGameStatus } from './detection/detectGameStatus';

export function makeMove(state: GameState, move: Move): GameState {
  const newBoard = applyMove(state.board, move);
  const newCastlingRights = updateCastlingRights(state.castlingRights, move, state.board);
  const newEnPassantTarget = computeEnPassantTarget(move, state.board);
  const newActiveColor = state.activeColor === 'white' ? 'black' : 'white';
  const newStatus = detectGameStatus(newBoard, newActiveColor, newEnPassantTarget, newCastlingRights);

  return {
    board: newBoard,
    activeColor: newActiveColor,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    status: newStatus,
    selectedPosition: null,
    legalMovesForSelected: [],
  };
}