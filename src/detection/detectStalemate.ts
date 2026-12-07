// bloom-deps:
import { GameState } from '../types';
import { isKingInCheck } from './isKingInCheck';
import { getAllLegalMoves } from '../moves/getAllLegalMoves';

export function detectStalemate(gameState: GameState): boolean {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState is null or undefined');
  }

  if (!Array.isArray(gameState.board) || !Array.isArray(gameState.board[0])) {
    throw new TypeError('gameState.board is not a 2D array');
  }

  if (gameState.currentTurn !== 'white' && gameState.currentTurn !== 'black') {
    throw new TypeError("gameState.currentTurn is not 'white' or 'black'");
  }

  const inCheck = isKingInCheck(gameState.board, gameState.currentTurn);
  if (inCheck) {
    return false;
  }

  const legalMoves = getAllLegalMoves(gameState);
  return legalMoves.length === 0;
}