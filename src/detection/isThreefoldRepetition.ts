// bloom-deps:
import { GameState } from '../types';

export function isThreefoldRepetition(gameState: GameState): boolean {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must not be null or undefined');
  }

  if (!Array.isArray(gameState.positionHistory)) {
    throw new TypeError('gameState.positionHistory must be an array');
  }

  if (gameState.positionHistory.length === 0) {
    throw new Error('gameState.positionHistory must not be empty');
  }

  const currentPosition = gameState.positionHistory[gameState.positionHistory.length - 1];

  let count = 0;
  for (const position of gameState.positionHistory) {
    if (position === currentPosition) {
      count++;
    }
  }

  return count >= 3;
}