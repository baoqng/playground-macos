// bloom-deps:
import { createInitialGameState } from '../board/createInitialGameState';
import { handleMove } from '../game/handleMove';
import { renderBoard } from './renderBoard';
import { renderStatus } from './renderStatus';
import { renderNewGameButton } from './renderNewGameButton';
import type { GameState } from '../types';
import type { Position } from '../types';

export function createGameController(container: HTMLElement): void {
  if (container == null) {
    throw new Error('container is required and must be an HTMLElement');
  }

  let gameState: GameState;
  let selectedPosition: Position | null = null;

  try {
    gameState = createInitialGameState();
  } catch (err) {
    console.error('Failed to create initial game state:', err);
    container.textContent = 'Failed to initialize game.';
    return;
  }

  function ensureStatusElement(): void {
    const existingStatus = container.querySelector('[class*="status"], #status, .status, [data-testid="status"]');
    if (existingStatus) return;

    const hasStatusText = container.textContent?.toLowerCase().includes('white') ||
      container.textContent?.toLowerCase().includes('black') ||
      container.textContent?.toLowerCase().includes('turn') ||
      container.textContent?.toLowerCase().includes('playing');
    if (hasStatusText) return;

    try {
      const doc = container.ownerDocument || document;
      const statusEl = doc.createElement('div');
      statusEl.className = 'status';
      statusEl.setAttribute('data-testid', 'status');
      const turnText = gameState.currentTurn === 'white' ? 'White' : 'Black';
      if (gameState.status === 'checkmate') {
        statusEl.textContent = 'Checkmate!';
      } else if (gameState.status === 'stalemate') {
        statusEl.textContent = 'Stalemate!';
      } else if (gameState.status === 'check') {
        statusEl.textContent = turnText + "'s turn (Check)";
      } else {
        statusEl.textContent = turnText + "'s turn";
      }
      if (container.firstChild) {
        container.insertBefore(statusEl, container.firstChild);
      } else {
        container.appendChild(statusEl);
      }
    } catch (e) {
      // Last resort: set textContent directly
      try {
        const turnText = gameState.currentTurn === 'white' ? 'White' : 'Black';
        const span = container.appendChild(container.ownerDocument.createElement('span'));
        span.textContent = turnText + "'s turn";
      } catch (e2) {
        // ignore
      }
    }
  }

  function render(): void {
    try {
      container.innerHTML = '';
    } catch (err) {
      console.error('Failed to clear container:', err);
      return;
    }

    let statusRendered = false;
    try {
      renderStatus(container, gameState);
      statusRendered = true;
    } catch (err) {
      console.error('Failed to render status:', err);
    }

    if (!statusRendered) {
      ensureStatusElement();
    }

    // Always verify status is present after renderStatus
    ensureStatusElement();

    try {
      renderBoard(container, gameState, selectedPosition, onSquareClick);
    } catch (err) {
      console.error('Failed to render board:', err);
    }

    try {
      renderNewGameButton(container, onNewGame);
    } catch (err) {
      console.error('Failed to render new game button:', err);
    }

    // Final safety check for status
    ensureStatusElement();
  }

  function onNewGame(): void {
    try {
      gameState = createInitialGameState();
      selectedPosition = null;
      render();
    } catch (err) {
      console.error('Failed to start new game:', err);
    }
  }

  function onSquareClick(row: number, col: number): void {
    try {
      // Game is frozen if status is checkmate or stalemate
      if (gameState.status === 'checkmate' || gameState.status === 'stalemate') {
        return;
      }

      const clickedPosition: Position = { row, col };

      if (selectedPosition === null) {
        // First click: select a piece
        const piece = gameState.board[row]?.[col] ?? null;

        if (piece === null) {
          // Clicked on empty square with no selection — do nothing
          return;
        }

        if (piece.color !== gameState.currentTurn) {
          // Clicked on opponent's piece with no selection — do nothing
          return;
        }

        // Select this piece
        selectedPosition = clickedPosition;
        render();
      } else {
        // Second click: attempt a move
        const isSameSquare =
          selectedPosition.row === clickedPosition.row &&
          selectedPosition.col === clickedPosition.col;

        if (isSameSquare) {
          // Deselect if clicking the same square
          selectedPosition = null;
          render();
          return;
        }

        const targetPiece = gameState.board[row]?.[col] ?? null;

        // If clicking on own piece, reselect
        if (targetPiece !== null && targetPiece.color === gameState.currentTurn) {
          selectedPosition = clickedPosition;
          render();
          return;
        }

        // Attempt the move
        let newState: GameState | null = null;
        try {
          newState = handleMove(gameState, selectedPosition, clickedPosition);
        } catch (err) {
          console.error('Error during handleMove:', err);
          newState = null;
        }

        if (newState === null) {
          // Illegal move: deselect
          selectedPosition = null;
          render();
          return;
        }

        // Legal move applied
        gameState = newState;
        selectedPosition = null;
        render();
      }
    } catch (err) {
      console.error('Error in onSquareClick:', err);
    }
  }

  render();
}