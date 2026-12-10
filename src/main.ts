import { setupStyles } from './ui/setupStyles';
import { createInitialBoard } from './board/createInitialBoard';
import { createBoardElement } from './ui/createBoardElement';
import { createStatusElement } from './ui/createStatusElement';
import { updateBoardElement } from './ui/updateBoardElement';
import { updateStatusElement } from './ui/updateStatusElement';
import { highlightSquares } from './ui/highlightSquares';
import { handleSquareClick } from './ui/handleSquareClick';
import { getGameStatus } from './detection/getGameStatus';
import { GameStatus } from './types';
import type { BoardState, Position, Move } from './types';

export function initGame(rootElement: HTMLElement): void {
  if (rootElement === null || rootElement === undefined) {
    throw new Error('rootElement is null or undefined');
  }

  // Step 1: Inject CSS styles
  setupStyles();

  // Step 2: Create initial game state
  const initialState: BoardState = createInitialBoard();

  // Step 3: Create board element and append to rootElement
  const boardEl = createBoardElement(initialState.board);
  rootElement.appendChild(boardEl);

  // Step 4: Create status element and append to rootElement
  const statusEl = createStatusElement();
  rootElement.appendChild(statusEl);

  // Step 5: Initialize local mutable variables
  let currentState: BoardState = initialState;
  let selectedPos: Position | null = null;
  let legalMovesForSelected: Move[] = [];
  let currentStatus: GameStatus = GameStatus.ACTIVE;

  // Initialize status display
  updateStatusElement(statusEl, currentStatus, currentState.activeColor);

  // Step 6: Attach click event listeners to each individual square element
  const squareElements = boardEl.querySelectorAll('[data-row][data-col]');

  squareElements.forEach((squareEl) => {
    squareEl.addEventListener('click', () => {
      // If game is frozen (checkmate or stalemate), do not accept further moves
      if (currentStatus === GameStatus.CHECKMATE || currentStatus === GameStatus.STALEMATE) {
        return;
      }

      const el = squareEl as HTMLElement;
      const rowStr = el.dataset.row;
      const colStr = el.dataset.col;

      if (rowStr === undefined || colStr === undefined) {
        return;
      }

      const row = parseInt(rowStr, 10);
      const col = parseInt(colStr, 10);

      handleSquareClick(
        row,
        col,
        {
          state: currentState,
          selectedPos,
          legalMovesForSelected,
          status: currentStatus,
        },
        {
          onStateChange: (newState: BoardState) => {
            currentState = newState;
            updateBoardElement(boardEl, currentState.board);
          },
          onSelectionChange: (newSelectedPos: Position | null, newLegalMoves: Move[]) => {
            selectedPos = newSelectedPos;
            legalMovesForSelected = newLegalMoves;
            highlightSquares(boardEl, selectedPos, legalMovesForSelected);
          },
          onStatusChange: (newStatus: GameStatus) => {
            currentStatus = newStatus;
            updateStatusElement(statusEl, currentStatus, currentState.activeColor);
          },
        }
      );
    });
  });

  // Set initial board highlights (none selected)
  highlightSquares(boardEl, selectedPos, legalMovesForSelected);
}