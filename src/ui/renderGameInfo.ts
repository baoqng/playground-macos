// bloom-deps:
import { GameState, GameStatus } from '../types';

const VALID_STATUSES: GameStatus[] = [
  'playing',
  'check',
  'checkmate',
  'stalemate',
  'draw_fifty_move',
  'draw_threefold_repetition',
];

const VALID_TURNS = ['white', 'black'];

function getStatusText(status: GameStatus): string {
  switch (status) {
    case 'playing':
      return 'Game in progress';
    case 'check':
      return 'Check!';
    case 'checkmate':
      return 'Checkmate!';
    case 'stalemate':
      return 'Stalemate - Draw';
    case 'draw_fifty_move':
      return 'Draw (Fifty-move rule)';
    case 'draw_threefold_repetition':
      return 'Draw (Threefold repetition)';
    default:
      throw new Error(`Invalid status: ${status}`);
  }
}

export function renderGameInfo(
  container: HTMLElement,
  gameState: GameState,
  status: GameStatus,
  onRestart: () => void
): void {
  if (container === null || container === undefined) {
    throw new Error('container must be a valid DOM element');
  }

  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }

  if (gameState === null || gameState === undefined) {
    throw new Error('gameState must not be null or undefined');
  }

  if (typeof gameState !== 'object') {
    throw new TypeError('gameState must be a valid GameState object');
  }

  if (gameState.currentTurn === null || gameState.currentTurn === undefined) {
    throw new Error('gameState.currentTurn must not be null or undefined');
  }

  if (!VALID_TURNS.includes(gameState.currentTurn)) {
    throw new Error(
      `gameState.currentTurn must be 'white' or 'black', got: ${gameState.currentTurn}`
    );
  }

  if (status === null || status === undefined) {
    throw new Error('status must not be null or undefined');
  }

  if (!VALID_STATUSES.includes(status)) {
    throw new Error(`status has an invalid value: ${status}`);
  }

  const statusText = getStatusText(status);

  const turnText =
    gameState.currentTurn === 'white' ? "White's turn" : "Black's turn";

  const uniqueId = Math.random().toString(36).slice(2);

  container.innerHTML = '';

  const infoWrapper = document.createElement('div');
  infoWrapper.className = 'game-info';
  infoWrapper.setAttribute('data-testid', 'game-info');

  const turnElement = document.createElement('div');
  turnElement.className = 'game-info__turn';
  turnElement.setAttribute('data-testid', 'current-turn');
  turnElement.textContent = turnText;

  const statusElement = document.createElement('div');
  statusElement.className = 'game-info__status';
  statusElement.setAttribute('data-testid', 'game-status');
  statusElement.textContent = statusText;

  const restartButton = document.createElement('button');
  restartButton.className = 'game-info__restart-btn';
  restartButton.setAttribute('data-testid', 'restart-button');
  restartButton.setAttribute('id', `restart-btn-${uniqueId}`);
  restartButton.textContent = 'Restart Game';
  restartButton.type = 'button';

  restartButton.addEventListener('click', () => {
    onRestart();
  });

  infoWrapper.appendChild(turnElement);
  infoWrapper.appendChild(statusElement);
  infoWrapper.appendChild(restartButton);

  container.appendChild(infoWrapper);
}