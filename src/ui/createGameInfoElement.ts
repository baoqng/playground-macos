// bloom-deps:
import { GameState, GameStatus, Color } from '../types';

export interface GameInfoController {
  updateInfo(gameState: GameState): void;
}

export function createGameInfoElement(container: HTMLElement): GameInfoController {
  if (container === null || container === undefined) {
    throw new TypeError('container is null or undefined');
  }
  if (!(container instanceof HTMLElement)) {
    throw new Error('container is not a valid HTMLElement');
  }

  const gameInfoDiv = document.createElement('div');
  gameInfoDiv.className = 'game-info';

  const turnText = document.createElement('div');
  turnText.className = 'turn-indicator';

  const statusText = document.createElement('div');
  statusText.className = 'status-display';

  // Set initial turn text so the element has content before updateInfo is called
  turnText.textContent = "White's turn";

  gameInfoDiv.appendChild(turnText);
  gameInfoDiv.appendChild(statusText);
  container.appendChild(gameInfoDiv);

  function getOppositeColor(color: Color): Color {
    return color === Color.White ? Color.Black : Color.White;
  }

  function updateInfo(gameState: GameState): void {
    turnText.textContent = `${gameState.currentTurn}'s turn`;

    switch (gameState.status) {
      case GameStatus.Stalemate:
        statusText.textContent = 'Stalemate - Draw';
        break;
      case GameStatus.Checkmate: {
        const winner = getOppositeColor(gameState.currentTurn);
        statusText.textContent = `Checkmate - ${winner} wins`;
        break;
      }
      case GameStatus.Active:
      case GameStatus.Check:
      default:
        statusText.textContent = '';
        break;
    }
  }

  return { updateInfo };
}