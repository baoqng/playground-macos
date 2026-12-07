// bloom-deps:

import { GameState } from '../types';

export function renderStatus(gameState: GameState, statusElement: HTMLElement): void {
  if (!statusElement) {
    return;
  }

  const { currentTurn, status } = gameState;

  const currentTurnCapitalized = currentTurn.charAt(0).toUpperCase() + currentTurn.slice(1);
  const opponentColor = currentTurn === 'white' ? 'Black' : 'White';

  let statusText: string;

  switch (status) {
    case 'checkmate':
      statusText = `Checkmate! ${opponentColor} wins`;
      break;
    case 'stalemate':
      statusText = 'Stalemate';
      break;
    case 'check':
      statusText = `${currentTurnCapitalized} is in check`;
      break;
    case 'playing':
    default:
      statusText = `${currentTurnCapitalized} to move`;
      break;
  }

  statusElement.textContent = statusText;
}