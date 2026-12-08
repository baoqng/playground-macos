// bloom-deps:
import { setupStyles } from './setupStyles';
import { createBoardElement } from './createBoardElement';
import { createStatusDisplay, updateStatusDisplay } from './statusDisplay';
import { renderPieces } from './renderPieces';
import { highlightSquares } from './highlightSquares';
import { highlightCheck } from './highlightCheck';
import { GameState } from '../state/GameState';
import { getLegalMoves } from '../moves/getLegalMoves';
import { Position, GameStatus } from '../types';

export function initApp(): void {
  const appEl = document.getElementById('app');
  if (appEl === null || appEl === undefined) {
    throw new Error('document.getElementById("app") returned null or undefined');
  }

  setupStyles();

  const gameState = new GameState();

  const { boardEl, squareEls } = createBoardElement();
  const statusEl = createStatusDisplay();

  appEl.appendChild(boardEl);
  appEl.appendChild(statusEl);

  renderPieces(gameState.board, squareEls);

  let selectedPos: Position | null = null;
  let legalMoveDests: Position[] = [];
  let gameOver = false;

  function getStatus(): GameStatus {
    return gameState.status;
  }

  function handleSquareClick(row: number, col: number): void {
    if (gameOver) {
      return;
    }

    const status = getStatus();
    if (status === 'checkmate' || status === 'stalemate') {
      gameOver = true;
      return;
    }

    const board = gameState.board;
    const currentTurn = gameState.currentTurn;
    const clickedPiece = board[row][col];

    if (selectedPos === null) {
      // No piece selected yet — try to select one
      if (clickedPiece !== null && clickedPiece !== undefined && clickedPiece.color === currentTurn) {
        selectedPos = { row, col };
        const legalMoves = getLegalMoves(
          board,
          selectedPos,
          gameState.enPassantTarget,
          gameState.castlingRights
        );
        legalMoveDests = legalMoves.map((m) => m.to);
        highlightSquares(squareEls, selectedPos, legalMoveDests);
      }
      return;
    }

    // A piece is already selected
    const isLegalDest = legalMoveDests.some(
      (p) => p.row === row && p.col === col
    );

    if (isLegalDest) {
      // Execute the move
      const legalMoves = getLegalMoves(
        gameState.board,
        selectedPos,
        gameState.enPassantTarget,
        gameState.castlingRights
      );
      const move = legalMoves.find(
        (m) => m.to.row === row && m.to.col === col
      );

      if (move !== undefined) {
        gameState.makeMove(move.from, move.to);
        renderPieces(gameState.board, squareEls);

        const newStatus = getStatus();

        // Clear highlights first
        highlightSquares(squareEls, null, []);

        if (newStatus === 'check' || newStatus === 'checkmate') {
          const kingPos = gameState.checkedKingPos !== undefined ? gameState.checkedKingPos : null;
          highlightCheck(squareEls, kingPos);
        }

        updateStatusDisplay(
          statusEl,
          newStatus,
          gameState.currentTurn,
          newStatus === 'checkmate' ? (gameState.currentTurn === 'white' ? 'black' : 'white') : undefined
        );

        if (newStatus === 'checkmate' || newStatus === 'stalemate') {
          gameOver = true;
        }
      }

      selectedPos = null;
      legalMoveDests = [];
    } else {
      // Clicked a non-legal square — deselect or re-select
      selectedPos = null;
      legalMoveDests = [];
      highlightSquares(squareEls, null, []);

      // If clicked on own piece, re-select it
      if (clickedPiece !== null && clickedPiece !== undefined && clickedPiece.color === currentTurn) {
        selectedPos = { row, col };
        const legalMoves = getLegalMoves(
          gameState.board,
          selectedPos,
          gameState.enPassantTarget,
          gameState.castlingRights
        );
        legalMoveDests = legalMoves.map((m) => m.to);
        highlightSquares(squareEls, selectedPos, legalMoveDests);
      }
    }
  }

  // Attach click handlers to all squares
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const squareEl = squareEls[row][col];
      const capturedRow = row;
      const capturedCol = col;
      squareEl.addEventListener('click', () => {
        handleSquareClick(capturedRow, capturedCol);
      });
    }
  }

  // Set initial status display
  updateStatusDisplay(statusEl, gameState.status, gameState.currentTurn);
}