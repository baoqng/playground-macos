// bloom-deps:
import { GameState, GameStatus, Color } from '../types';

export function renderStatus(container: HTMLElement, gameState: GameState): void {
  if (container === null || container === undefined || !(container instanceof HTMLElement)) {
    throw new TypeError('container must be a valid DOM element');
  }

  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState is null or undefined');
  }

  const validStatuses: GameStatus[] = ['playing', 'check', 'checkmate', 'stalemate'];
  if (!validStatuses.includes(gameState.status)) {
    throw new Error(`Invalid gameState.status: '${gameState.status}'. Must be one of: ${validStatuses.join(', ')}`);
  }

  const validTurns: Color[] = ['white', 'black'];
  if (!validTurns.includes(gameState.currentTurn)) {
    throw new Error(`Invalid gameState.currentTurn: '${gameState.currentTurn}'. Must be either 'white' or 'black'`);
  }

  let statusText: string;

  switch (gameState.status) {
    case 'playing':
      statusText = gameState.currentTurn === 'white' ? 'White to move' : 'Black to move';
      break;
    case 'check':
      statusText = 'Check!';
      break;
    case 'checkmate':
      statusText = gameState.currentTurn === 'black' ? 'Checkmate! White wins' : 'Checkmate! Black wins';
      break;
    case 'stalemate':
      statusText = 'Stalemate!';
      break;
    default:
      throw new Error(`Unhandled game status: '${gameState.status}'`);
  }

  container.textContent = statusText;
}