// bloom-deps:
import type { GameState, Piece } from '../types';
import { renderPiece } from './renderPiece';

export function createStatusElement(
  gameState: GameState,
  capturedPieces: { red: Piece[]; black: Piece[] }
): HTMLElement {
  const container = document.createElement('div');
  container.className = 'xiangqi-status';

  const turnIndicator = document.createElement('p');
  turnIndicator.className = 'turn-indicator';

  if (gameState.status === 'playing') {
    const colorText = gameState.activeColor === 'red' ? '紅方' : '黑方';
    turnIndicator.textContent = '當前回合: ' + colorText;
  } else if (gameState.status === 'red_wins') {
    turnIndicator.textContent = '紅方勝！';
    turnIndicator.classList.add('game-result');
  } else if (gameState.status === 'black_wins') {
    turnIndicator.textContent = '黑方勝！';
    turnIndicator.classList.add('game-result');
  } else if (gameState.status === 'draw') {
    turnIndicator.textContent = '和棋！';
    turnIndicator.classList.add('game-result');
  }

  container.appendChild(turnIndicator);

  const capturedContainer = document.createElement('div');
  capturedContainer.className = 'captured-pieces';

  const capturedRed = document.createElement('div');
  capturedRed.className = 'captured-red';
  const redPiecesText = capturedPieces.red.map((piece) => renderPiece(piece)).join('');
  capturedRed.textContent = '紅方被吃: ' + redPiecesText;

  const capturedBlack = document.createElement('div');
  capturedBlack.className = 'captured-black';
  const blackPiecesText = capturedPieces.black.map((piece) => renderPiece(piece)).join('');
  capturedBlack.textContent = '黑方被吃: ' + blackPiecesText;

  capturedContainer.appendChild(capturedRed);
  capturedContainer.appendChild(capturedBlack);

  container.appendChild(capturedContainer);

  return container;
}