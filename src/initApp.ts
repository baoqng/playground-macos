// bloom-deps:
import { createInitialState } from './createInitialState';
import { getLegalMoves } from './getLegalMoves';
import { applyMove } from './applyMove';
import { getGameStatus } from './getGameStatus';
import { setupStyles } from './ui/setupStyles';
import { createBoardElement } from './ui/createBoardElement';
import { renderPieces } from './ui/renderPieces';
import { updateHighlights } from './ui/updateHighlights';
import { createStatusBar, updateStatusBar } from './ui/statusBar';
import { createGameOverOverlay, showGameOverOverlay } from './ui/gameOverOverlay';
import type { Position, Move } from './types';

export function initApp(root: HTMLElement): void {
  setupStyles();

  let state = createInitialState();

  let selectedPos: Position | null = null;
  let currentLegalMoves: Move[] = [];

  const { boardContainer, cells } = createBoardElement();
  const statusBar = createStatusBar();
  const overlay = createGameOverOverlay();

  root.appendChild(boardContainer);
  root.appendChild(statusBar);
  root.appendChild(overlay);

  renderPieces(cells, state.board);
  updateStatusBar(statusBar, state.statusMessage);

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const row = r;
      const col = c;

      cells[row][col].addEventListener('click', () => {
        if (state.gameOver) {
          return;
        }

        if (selectedPos === null) {
          const piece = state.board[row][col];
          if (piece !== null && piece !== undefined && piece.color === state.activeColor) {
            selectedPos = { row, col };
            const allLegalForPiece = getLegalMoves(state.board, state.activeColor).filter(
              (m) => m.from.row === row && m.from.col === col
            );
            currentLegalMoves = allLegalForPiece;
            updateHighlights(cells, selectedPos, currentLegalMoves.map((m) => m.to));
          }
        } else {
          const move = currentLegalMoves.find(
            (m) => m.to.row === row && m.to.col === col
          );

          if (move !== undefined) {
            state.board = applyMove(state.board, move);
            const nextColor = state.activeColor === 'red' ? 'black' : 'red';
            const status = getGameStatus(state.board, nextColor);
            state.activeColor = nextColor;
            state.gameOver = status.gameOver;
            state.winner = status.winner;
            state.inCheck = status.inCheck;
            state.statusMessage = status.statusMessage;

            selectedPos = null;
            currentLegalMoves = [];

            renderPieces(cells, state.board);
            updateHighlights(cells, null, []);
            updateStatusBar(statusBar, state.statusMessage);

            if (state.gameOver) {
              showGameOverOverlay(overlay, state.statusMessage);
            }
          } else {
            const piece = state.board[row][col];
            if (piece !== null && piece !== undefined && piece.color === state.activeColor) {
              selectedPos = { row, col };
              const allLegalForPiece = getLegalMoves(state.board, state.activeColor).filter(
                (m) => m.from.row === row && m.from.col === col
              );
              currentLegalMoves = allLegalForPiece;
              updateHighlights(cells, selectedPos, currentLegalMoves.map((m) => m.to));
            } else {
              selectedPos = null;
              currentLegalMoves = [];
              updateHighlights(cells, null, []);
            }
          }
        }
      });
    }
  }
}