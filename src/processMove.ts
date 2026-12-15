// bloom-deps:
import { GameState, Move, Color } from './types';
import { applyMove } from './applyMove';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from './getAllLegalMoves';
import { findGeneral } from './findGeneral';

export function processMove(state: GameState, move: Move): GameState {
  if (state.gameOver) {
    return state;
  }

  const newBoard = applyMove(state.board, move);

  const nextColor: Color = state.activeColor === 'red' ? 'black' : 'red';

  const check = isInCheck(newBoard, nextColor);

  const moves = getAllLegalMoves(newBoard, nextColor);

  const isCheckmate = moves.length === 0 && check;
  const isStalemate = moves.length === 0 && !check;
  const gameOver = moves.length === 0;

  const checkedGeneralPos = check ? findGeneral(newBoard, nextColor) : null;

  return {
    board: newBoard,
    activeColor: nextColor,
    isCheck: check,
    isCheckmate,
    isStalemate,
    checkedGeneralPos,
    gameOver,
  };
}