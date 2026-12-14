// bloom-deps:
import { GameState, GameStatus, Color } from '../types';

export function renderStatus(state: GameState): HTMLElement {
  const container = document.createElement('div');
  container.className = 'game-status';

  const turnIndicator = document.createElement('p');
  turnIndicator.className = 'turn-indicator';

  if (state.status === GameStatus.PLAYING) {
    turnIndicator.textContent = 'Current Turn: ' + (state.currentTurn === Color.RED ? 'Red' : 'Black');
  } else if (state.status === GameStatus.RED_WIN) {
    turnIndicator.textContent = 'Red Wins!';
  } else if (state.status === GameStatus.BLACK_WIN) {
    turnIndicator.textContent = 'Black Wins!';
  } else if (state.status === GameStatus.DRAW) {
    turnIndicator.textContent = 'Draw!';
  }

  const moveCount = document.createElement('p');
  moveCount.className = 'move-count';
  moveCount.textContent = 'Moves: ' + state.moveHistory.length;

  container.appendChild(turnIndicator);
  container.appendChild(moveCount);

  return container;
}