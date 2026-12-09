import { GameState, Move } from '../types';
import { getLegalMoves } from '../moves/getLegalMoves';
import { applyMove } from './applyMove';
import { updateCastlingRights } from './updateCastlingRights';
import { updateEnPassantTarget } from './updateEnPassantTarget';
import { getOpponentColor } from '../utils/getOpponentColor';
import { detectCheckmate } from '../detection/detectCheckmate';
import { detectStalemate } from '../detection/detectStalemate';

export function makeMove(state: GameState, move: Move): GameState | null {
  if (!state || !move) {
    return null;
  }

  // Check that the piece at move.from belongs to the current player
  const piece = state.board[move.from.row]?.[move.from.col];
  if (!piece || piece.color !== state.currentTurn) {
    return null;
  }

  const legalMoves = getLegalMoves(state.board, move.from, state);

  const isLegal = legalMoves.some(
    (lm) =>
      lm.to.row === move.to.row &&
      lm.to.col === move.to.col &&
      !!lm.isEnPassant === !!move.isEnPassant &&
      !!lm.isCastling === !!move.isCastling
  );

  if (!isLegal) {
    return null;
  }

  const newBoard = applyMove(state.board, move);

  const newCastlingRights = updateCastlingRights(state.castlingRights, state.board, move);

  const newEnPassantTarget = updateEnPassantTarget(state.board, move);

  const nextTurn = getOpponentColor(state.currentTurn);

  const nextState: GameState = {
    board: newBoard,
    currentTurn: nextTurn,
    enPassantTarget: newEnPassantTarget,
    castlingRights: newCastlingRights,
    gameOver: false,
    result: null,
  };

  const isCheckmate = detectCheckmate(newBoard, nextTurn, nextState);
  if (isCheckmate) {
    return {
      ...nextState,
      gameOver: true,
      result: `${state.currentTurn} wins by checkmate`,
    };
  }

  const isStalemate = detectStalemate(newBoard, nextTurn, nextState);
  if (isStalemate) {
    return {
      ...nextState,
      gameOver: true,
      result: 'draw by stalemate',
    };
  }

  return nextState;
}