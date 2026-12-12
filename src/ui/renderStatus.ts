// bloom-deps:
import { GameState } from '../types';
import { getPieceChar } from './getPieceChar';

export function renderStatus(container: HTMLElement, state: GameState): void {
  container.innerHTML = '';

  const gameInfo = document.createElement('div');
  gameInfo.className = 'game-info';

  const statusDisplay = document.createElement('div');
  statusDisplay.className = 'status-display';

  if (state.status === 'playing') {
    statusDisplay.textContent = state.currentTurn === 'red' ? "Red's Turn" : "Black's Turn";
  } else if (state.status === 'red_wins') {
    statusDisplay.textContent = 'Red Wins!';
  } else if (state.status === 'black_wins') {
    statusDisplay.textContent = 'Black Wins!';
  } else if (state.status === 'draw') {
    statusDisplay.textContent = 'Draw!';
  }

  gameInfo.appendChild(statusDisplay);

  const redCapturedArea = document.createElement('div');
  redCapturedArea.className = 'captured-area';
  redCapturedArea.appendChild(document.createTextNode('Red captured: '));
  for (const piece of state.capturedByRed) {
    const span = document.createElement('span');
    span.textContent = getPieceChar(piece);
    redCapturedArea.appendChild(span);
  }
  gameInfo.appendChild(redCapturedArea);

  const blackCapturedArea = document.createElement('div');
  blackCapturedArea.className = 'captured-area';
  blackCapturedArea.appendChild(document.createTextNode('Black captured: '));
  for (const piece of state.capturedByBlack) {
    const span = document.createElement('span');
    span.textContent = getPieceChar(piece);
    blackCapturedArea.appendChild(span);
  }
  gameInfo.appendChild(blackCapturedArea);

  container.appendChild(gameInfo);
}