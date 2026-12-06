// bloom-deps:
import { GameState, Move } from '../types';
import { applyMove } from '../board/applyMove';
import { isKingInCheck } from '../detection/isKingInCheck';

export function filterLegalMoves(gameState: GameState, moves: Move[]): Move[] {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must not be null or undefined');
  }

  if (!Array.isArray(moves)) {
    throw new TypeError('moves must be an array');
  }

  if (
    !gameState.board ||
    !Array.isArray(gameState.board) ||
    gameState.board.length !== 8 ||
    !gameState.board.every((row) => Array.isArray(row) && row.length === 8)
  ) {
    throw new Error('gameState.board must be an 8x8 2D array');
  }

  for (const move of moves) {
    const { from, to } = move;
    if (
      from.row < 0 || from.row > 7 ||
      from.col < 0 || from.col > 7 ||
      to.row < 0 || to.row > 7 ||
      to.col < 0 || to.col > 7
    ) {
      throw new Error(
        `Move has invalid position coordinates outside [0,7]: from(${from.row},${from.col}) to(${to.row},${to.col})`
      );
    }
  }

  const currentTurn = gameState.currentTurn;

  const legalMoves: Move[] = [];

  for (const move of moves) {
    const resultState = applyMove(gameState, move);
    const kingInCheck = isKingInCheck(resultState.board, currentTurn);
    if (!kingInCheck) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}