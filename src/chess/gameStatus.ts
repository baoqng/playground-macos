// bloom-deps:
import { GameState, Color } from './types';
import { isKingInCheck } from './checkDetection';
import { getAllLegalMoves } from './gameLogic';

export type GameStatusResult = {
  status: 'playing' | 'check' | 'checkmate' | 'stalemate';
  winner: Color | null;
};

export function getGameStatus(gameState: GameState): GameStatusResult {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must be a non-null GameState object');
  }

  if (typeof gameState !== 'object') {
    throw new TypeError('gameState must be an object');
  }

  if (!gameState.board || !Array.isArray(gameState.board)) {
    throw new Error('gameState.board must be a valid Board');
  }

  if (
    gameState.activeColor !== 'white' &&
    gameState.activeColor !== 'black'
  ) {
    throw new Error('gameState.activeColor must be "white" or "black"');
  }

  const { activeColor, board } = gameState;

  const legalMoves = getAllLegalMoves(gameState, activeColor);
  const hasLegalMoves = legalMoves.length > 0;

  const inCheck = isKingInCheck(board, activeColor);

  if (!hasLegalMoves && inCheck) {
    const winner: Color = activeColor === 'white' ? 'black' : 'white';
    return {
      status: 'checkmate',
      winner,
    };
  }

  if (!hasLegalMoves && !inCheck) {
    return {
      status: 'stalemate',
      winner: null,
    };
  }

  if (inCheck && hasLegalMoves) {
    return {
      status: 'check',
      winner: null,
    };
  }

  return {
    status: 'playing',
    winner: null,
  };
}