// bloom-deps:
import { setupStyles } from './ui/setupStyles';
import { createInitialState } from './createInitialState';
import { createBoardElement } from './ui/createBoardElement';
import { createStatusElement } from './ui/createStatusElement';
import { highlightSquares } from './ui/highlightSquares';
import { handleSquareClick } from './handleSquareClick';
import { GameState } from './types';

export function initChessApp(): void {
  setupStyles();

  const container = document.createElement('div');
  container.id = 'chess-container';

  let gameState: GameState = createInitialState();

  let boardEl: HTMLDivElement = createBoardElement(gameState.board);
  let statusEl: HTMLDivElement = createStatusElement(gameState);

  container.appendChild(boardEl);
  container.appendChild(statusEl);

  const root = document.getElementById('app') ?? document.body;
  root.appendChild(container);

  function attachClickListeners(board: HTMLDivElement): void {
    const squares = board.querySelectorAll('.chess-square');
    squares.forEach((square) => {
      const el = square as HTMLElement;
      el.addEventListener('click', () => {
        if (gameState.status === 'checkmate' || gameState.status === 'stalemate') {
          return;
        }
        const row = parseInt(el.dataset.row as string, 10);
        const col = parseInt(el.dataset.col as string, 10);
        gameState = handleSquareClick(row, col, gameState);
        render();
      });
    });
  }

  function render(): void {
    const newBoardEl: HTMLDivElement = createBoardElement(gameState.board);
    const newStatusEl: HTMLDivElement = createStatusElement(gameState);

    container.replaceChild(newBoardEl, boardEl);
    container.replaceChild(newStatusEl, statusEl);

    boardEl = newBoardEl;
    statusEl = newStatusEl;

    highlightSquares(boardEl, gameState);
    attachClickListeners(boardEl);
  }

  highlightSquares(boardEl, gameState);
  attachClickListeners(boardEl);
}

initChessApp();