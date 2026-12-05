// bloom-deps:

import { createInitialGameState } from './board';
import { getAllLegalMoves } from './checkDetection';
import { initUI, renderBoard, renderStatus } from './ui';
import { applyMove as applyMoveFromLogic } from './gameLogic';
import { GameState, Move, Position, Color } from './types';

let currentState: GameState = createInitialGameState();
let selectedPosition: Position | null = null;
let currentLegalMoves: Move[] = [];

function handleSquareClick(pos: Position): void {
  const { board, currentTurn } = currentState;
  const clickedPiece = board[pos.row] != null ? board[pos.row][pos.col] : null;

  if (selectedPosition !== null) {
    // Check if clicking on own piece — re-select
    if (
      clickedPiece !== null &&
      typeof clickedPiece === 'object' &&
      clickedPiece.color === currentTurn
    ) {
      selectedPosition = pos;
      currentLegalMoves = getAllLegalMoves(currentState, currentTurn).filter(
        (m) => m.from.row === pos.row && m.from.col === pos.col
      );
      renderBoard(
        getContainer(),
        currentState,
        currentLegalMoves,
        selectedPosition,
        handleSquareClick
      );
      return;
    }

    // Attempt to move to clicked square
    const matchingMove = currentLegalMoves.find(
      (m) => m.to.row === pos.row && m.to.col === pos.col
    );

    if (matchingMove !== undefined) {
      currentState = applyMoveFromLogic(currentState, matchingMove);
      selectedPosition = null;
      currentLegalMoves = [];
    } else {
      // Clicked invalid square — deselect
      selectedPosition = null;
      currentLegalMoves = [];
    }
  } else {
    // No piece selected yet
    if (
      clickedPiece !== null &&
      typeof clickedPiece === 'object' &&
      clickedPiece.color === currentTurn
    ) {
      selectedPosition = pos;
      currentLegalMoves = getAllLegalMoves(currentState, currentTurn).filter(
        (m) => m.from.row === pos.row && m.from.col === pos.col
      );
    }
  }

  const container = getContainer();
  renderBoard(container, currentState, currentLegalMoves, selectedPosition, handleSquareClick);
  renderStatus(container, currentState);
}

function getContainer(): HTMLElement {
  const el = document.getElementById('chess-app');
  if (el === null || el === undefined) {
    throw new Error('Chess app container element not found');
  }
  return el;
}

export function startGame(): void {
  currentState = createInitialGameState();
  selectedPosition = null;
  currentLegalMoves = [];

  let container = document.getElementById('chess-app');
  if (container === null || container === undefined) {
    container = document.createElement('div');
    container.id = 'chess-app';
    container.className = 'chess-app-root';
    document.body.appendChild(container);
  } else {
    container.id = 'chess-app';
    container.className = 'chess-app-root';
  }

  initUI(container, currentState);
  renderBoard(container, currentState, currentLegalMoves, selectedPosition, handleSquareClick);
  renderStatus(container, currentState);
}

// Auto-start when DOM is ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      try {
        startGame();
      } catch (err) {
        console.error('Failed to start chess game:', err);
        throw err;
      }
    });
  } else {
    try {
      startGame();
    } catch (err) {
      console.error('Failed to start chess game:', err);
      throw err;
    }
  }
}