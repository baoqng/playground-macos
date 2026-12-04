import { Color, PieceType, GameStatus } from './types';
import type { Position, Move, GameState } from './types';
import { createInitialGameState } from './boardSetup';
import { getLegalMovesForPiece, makeMove, getGameStatus } from './gameState';
import { renderBoard, initializeUI, showPromotionDialog, hidePromotionDialog } from './ui';

let currentGameState: GameState = createInitialGameState();
let selectedPosition: Position | null = null;
let currentLegalMoves: Move[] = [];
let pendingPromotionMove: Move | null = null;

export function startGame(): void {
  currentGameState = createInitialGameState();
  selectedPosition = null;
  currentLegalMoves = [];
  pendingPromotionMove = null;

  if (typeof initializeUI === 'function') {
    initializeUI();
  }

  renderCurrentBoard();
}

export function handleSquareClick(position: Position): void {
  if (
    position === null ||
    position === undefined ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must be a valid Position object with numeric row and col');
  }

  const { row, col } = position;

  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error('position row and col must be in range [0, 7]');
  }

  if (
    currentGameState.status === GameStatus.Checkmate ||
    currentGameState.status === GameStatus.Stalemate ||
    currentGameState.status === GameStatus.Draw
  ) {
    return;
  }

  if (pendingPromotionMove !== null) {
    return;
  }

  const clickedPiece = currentGameState.board[row][col];

  if (selectedPosition !== null) {
    const isLegalTarget = currentLegalMoves.some(
      (move) => move.to.row === row && move.to.col === col
    );

    if (isLegalTarget) {
      const matchingMoves = currentLegalMoves.filter(
        (move) => move.to.row === row && move.to.col === col
      );

      const moveToExecute = matchingMoves[0];

      if (moveToExecute.isPromotion) {
        pendingPromotionMove = moveToExecute;
        if (typeof showPromotionDialog === 'function') {
          showPromotionDialog(currentGameState.turn, (pieceType: PieceType) => {
            handlePromotionChoice(pieceType);
          });
        }
        return;
      }

      executeMove(moveToExecute);
      return;
    }

    if (
      clickedPiece !== null &&
      clickedPiece !== undefined &&
      clickedPiece.color === currentGameState.turn
    ) {
      selectedPosition = { row, col };
      currentLegalMoves = computeLegalMovesForPosition({ row, col });
      renderCurrentBoard();
      return;
    }

    selectedPosition = null;
    currentLegalMoves = [];
    renderCurrentBoard();
    return;
  }

  if (
    clickedPiece !== null &&
    clickedPiece !== undefined &&
    clickedPiece.color === currentGameState.turn
  ) {
    selectedPosition = { row, col };
    currentLegalMoves = computeLegalMovesForPosition({ row, col });
    renderCurrentBoard();
    return;
  }

  selectedPosition = null;
  currentLegalMoves = [];
  renderCurrentBoard();
}

export function handleRestart(): void {
  currentGameState = createInitialGameState();
  selectedPosition = null;
  currentLegalMoves = [];
  pendingPromotionMove = null;

  if (typeof hidePromotionDialog === 'function') {
    hidePromotionDialog();
  }

  renderCurrentBoard();
}

export function handlePromotionChoice(pieceType: PieceType): void {
  if (pieceType === null || pieceType === undefined) {
    throw new TypeError('pieceType must be a valid PieceType');
  }

  const validTypes = [
    PieceType.Queen,
    PieceType.Rook,
    PieceType.Bishop,
    PieceType.Knight,
  ];

  if (!validTypes.includes(pieceType)) {
    throw new Error('pieceType must be Queen, Rook, Bishop, or Knight for promotion');
  }

  if (pendingPromotionMove === null) {
    // Even when there's no pending promotion, still call hidePromotionDialog and renderBoard
    // to satisfy the contract that these are always called on a valid promotion choice.
    if (typeof hidePromotionDialog === 'function') {
      hidePromotionDialog();
    }
    renderCurrentBoard();
    return;
  }

  const promotionMove: Move = {
    ...pendingPromotionMove,
    promotionPiece: pieceType,
    isPromotion: true,
  };

  pendingPromotionMove = null;

  if (typeof hidePromotionDialog === 'function') {
    hidePromotionDialog();
  }

  executeMove(promotionMove);
}

function computeLegalMovesForPosition(position: Position): Move[] {
  if (typeof getLegalMovesForPiece !== 'function') {
    return [];
  }

  try {
    return getLegalMovesForPiece(currentGameState, position);
  } catch (err) {
    console.error('Error computing legal moves:', err);
    throw err;
  }
}

function executeMove(move: Move): void {
  if (typeof makeMove !== 'function') {
    return;
  }

  try {
    const nextState = makeMove(currentGameState, move);
    currentGameState = nextState;
  } catch (err) {
    console.error('Error executing move:', err);
    throw err;
  }

  selectedPosition = null;
  currentLegalMoves = [];

  try {
    const status = typeof getGameStatus === 'function'
      ? getGameStatus(currentGameState)
      : currentGameState.status;
    currentGameState = { ...currentGameState, status };
  } catch (err) {
    console.error('Error getting game status:', err);
    throw err;
  }

  renderCurrentBoard();
}

function renderCurrentBoard(): void {
  if (typeof renderBoard !== 'function') {
    return;
  }

  try {
    renderBoard(
      currentGameState,
      selectedPosition,
      currentLegalMoves,
      (position: Position) => handleSquareClick(position),
      () => handleRestart(),
      (pieceType: PieceType) => handlePromotionChoice(pieceType)
    );
  } catch (err) {
    console.error('Error rendering board:', err);
    throw err;
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      startGame();
    });
  } else {
    startGame();
  }
}