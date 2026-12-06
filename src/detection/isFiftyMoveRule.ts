import { GameState } from '../types';

export function isFiftyMoveRule(gameState: GameState): boolean {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must not be null or undefined');
  }

  if (typeof gameState.halfMoveClock !== 'number' || Number.isNaN(gameState.halfMoveClock)) {
    throw new TypeError('gameState.halfMoveClock must be a number');
  }

  if (gameState.halfMoveClock < 0) {
    throw new TypeError('gameState.halfMoveClock must not be negative');
  }

  return gameState.halfMoveClock >= 100;
}