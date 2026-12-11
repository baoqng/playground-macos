// bloom-deps:
import { GameState, Move, Color } from './types';
import { applyMove } from './applyMove';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from './getAllLegalMoves';
import { findGeneral } from './findGeneral';

export function handleMove(state: GameState, move: Move): GameState {
  try {
    const newBoard = applyMove(state.board, move);

    const nextColor: Color = state.activeColor === Color.RED ? Color.BLACK : Color.RED;

    let checkStatus: boolean;
    try {
      checkStatus = isInCheck(newBoard, nextColor);
    } catch (err) {
      throw new Error(`handleMove: isInCheck failed for color ${nextColor}: ${err}`);
    }

    let moves: Move[];
    try {
      moves = getAllLegalMoves(newBoard, nextColor);
    } catch (err) {
      throw new Error(`handleMove: getAllLegalMoves failed for color ${nextColor}: ${err}`);
    }

    let isCheckmate = false;
    let isStalemate = false;
    let gameOver = false;
    let generalInCheckPosition = null;

    if (moves.length === 0 && checkStatus === true) {
      isCheckmate = true;
      gameOver = true;
    } else if (moves.length === 0 && checkStatus === false) {
      isStalemate = true;
      gameOver = true;
    } else if (checkStatus === true && moves.length > 0) {
      try {
        generalInCheckPosition = findGeneral(newBoard, nextColor);
      } catch (err) {
        throw new Error(`handleMove: findGeneral failed for color ${nextColor}: ${err}`);
      }
    }

    const newState: GameState = {
      board: newBoard,
      activeColor: nextColor,
      isCheck: checkStatus && moves.length > 0,
      isCheckmate,
      isStalemate,
      gameOver,
      selectedPosition: null,
      legalMovesForSelected: [],
      generalInCheckPosition: (checkStatus && !isCheckmate) ? generalInCheckPosition : null,
    };

    return newState;
  } catch (err) {
    throw new Error(`handleMove: unexpected error applying move from (${move.from.row},${move.from.col}) to (${move.to.row},${move.to.col}): ${err}`);
  }
}