// bloom-deps:
import { GameState } from '../types';
import { renderPiece } from './renderPiece';

export function createStatusElement(gameState: GameState, inCheck: boolean): HTMLElement {
  const container = document.createElement('div');
  container.className = 'game-status';

  // 1. Turn indicator
  const turnIndicator = document.createElement('div');
  turnIndicator.className = 'turn-indicator';

  const status = gameState.status;

  if (status === 'playing') {
    turnIndicator.textContent = `Current Turn: ${gameState.activeColor === 'red' ? 'Red (紅)' : 'Black (黑)'}`;
  } else if (status === 'red_wins') {
    turnIndicator.textContent = 'Red (紅) Wins! Checkmate!';
  } else if (status === 'black_wins') {
    turnIndicator.textContent = 'Black (黑) Wins! Checkmate!';
  } else if (status === 'draw') {
    turnIndicator.textContent = 'Game Drawn - Stalemate';
  }

  container.appendChild(turnIndicator);

  // 2. Check warning
  if (inCheck && status === 'playing') {
    const checkWarning = document.createElement('span');
    checkWarning.className = 'check-warning';
    checkWarning.textContent = 'Check!';
    container.appendChild(checkWarning);
  }

  // 3. Captured pieces
  const capturedPiecesDiv = document.createElement('div');
  capturedPiecesDiv.className = 'captured-pieces';

  const capturedPieces = gameState.capturedPieces ?? [];

  const redCaptured = capturedPieces.filter(piece => piece !== null && piece.color === 'red');
  const blackCaptured = capturedPieces.filter(piece => piece !== null && piece.color === 'black');

  const capturedRedDiv = document.createElement('div');
  capturedRedDiv.className = 'captured-red';
  const redPieceChars = redCaptured.map(piece => renderPiece(piece)).join(' ');
  capturedRedDiv.textContent = 'Red captured: ' + redPieceChars;

  const capturedBlackDiv = document.createElement('div');
  capturedBlackDiv.className = 'captured-black';
  const blackPieceChars = blackCaptured.map(piece => renderPiece(piece)).join(' ');
  capturedBlackDiv.textContent = 'Black captured: ' + blackPieceChars;

  capturedPiecesDiv.appendChild(capturedRedDiv);
  capturedPiecesDiv.appendChild(capturedBlackDiv);
  container.appendChild(capturedPiecesDiv);

  // 4. Reset button
  const resetButton = document.createElement('button');
  resetButton.className = 'reset-button';
  resetButton.textContent = 'New Game';
  container.appendChild(resetButton);

  return container;
}