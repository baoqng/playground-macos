import { GameState, Move, Position, Piece, PieceType, PieceColor } from './types';
import { createGameState, applyMove, getGameStatus } from './gameState';
import { getLegalMoves } from './checkDetection';

const PIECE_SYMBOLS: Record<PieceColor, Record<PieceType, string>> = {
  white: {
    king: '\u2654',
    queen: '\u2655',
    rook: '\u2656',
    bishop: '\u2657',
    knight: '\u2658',
    pawn: '\u2659',
  },
  black: {
    king: '\u265A',
    queen: '\u265B',
    rook: '\u265C',
    bishop: '\u265D',
    knight: '\u265E',
    pawn: '\u265F',
  },
};

interface UIState {
  gameState: GameState;
  selectedPosition: Position | null;
  legalMovesForSelected: Move[];
}

function getStatusText(state: GameState): string {
  const { status, activeColor } = state;
  const colorName = activeColor === 'white' ? 'White' : 'Black';

  if (status === 'checkmate') {
    const winner = activeColor === 'white' ? 'Black' : 'White';
    return `Checkmate! ${winner} wins!`;
  }
  if (status === 'stalemate') {
    return `Stalemate! It's a draw.`;
  }
  if (status === 'check') {
    return `${colorName} is in check!`;
  }
  return `${colorName}'s turn`;
}

export function initApp(container: HTMLElement): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }

  const uiState: UIState = {
    gameState: getGameStatus(createGameState()),
    selectedPosition: null,
    legalMovesForSelected: [],
  };

  // Build main layout
  const appWrapper = document.createElement('div');
  appWrapper.id = 'chess-app-wrapper';
  appWrapper.className = 'chess-app-wrapper';

  const statusBar = document.createElement('div');
  statusBar.id = 'chess-status-bar';
  statusBar.className = 'chess-status-bar';

  const boardContainer = document.createElement('div');
  boardContainer.id = 'chess-board-container';
  boardContainer.className = 'chess-board-container';

  const boardEl = document.createElement('div');
  boardEl.id = 'chess-board';
  boardEl.className = 'chess-board';

  boardContainer.appendChild(boardEl);
  appWrapper.appendChild(statusBar);
  appWrapper.appendChild(boardContainer);

  // Inject styles
  injectStyles();

  container.appendChild(appWrapper);

  renderBoard(boardEl, statusBar, uiState);
}

function renderBoard(boardEl: HTMLElement, statusBar: HTMLElement, uiState: UIState): void {
  // Clear board
  boardEl.innerHTML = '';

  const { gameState, selectedPosition, legalMovesForSelected } = uiState;
  const { board, status } = gameState;

  // Update status text
  statusBar.textContent = getStatusText(gameState);

  // Build set of legal move destination positions for fast lookup
  const legalDestSet = new Set<string>();
  for (const move of legalMovesForSelected) {
    legalDestSet.add(`${move.to.row},${move.to.col}`);
  }

  const isGameOver = status === 'checkmate' || status === 'stalemate';

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement('div');
      const squareId = `square-${row}-${col}`;
      square.id = squareId;
      square.className = 'chess-square';

      // Add data-row and data-col attributes
      square.setAttribute('data-row', String(row));
      square.setAttribute('data-col', String(col));

      const isLight = (row + col) % 2 === 0;
      square.classList.add(isLight ? 'chess-square-light' : 'chess-square-dark');
      square.classList.add(isLight ? 'light' : 'dark');

      const isSelected =
        selectedPosition !== null &&
        selectedPosition.row === row &&
        selectedPosition.col === col;

      if (isSelected) {
        square.classList.add('chess-square-selected');
        square.classList.add('selected');
        square.classList.add('highlight');
        square.setAttribute('data-selected', 'true');
      }

      const isLegalDest = legalDestSet.has(`${row},${col}`);
      if (isLegalDest) {
        square.classList.add('chess-square-legal');
        square.classList.add('legal-move');
        square.classList.add('legal');
      }

      const piece = board[row][col];
      if (piece !== null && piece !== undefined) {
        const pieceEl = document.createElement('span');
        pieceEl.id = `piece-${row}-${col}`;
        pieceEl.className = `chess-piece chess-piece-${piece.color}`;
        pieceEl.setAttribute('data-piece', piece.type);
        const symbolMap = PIECE_SYMBOLS[piece.color];
        if (typeof symbolMap !== 'undefined') {
          pieceEl.textContent = symbolMap[piece.type] ?? '';
        }
        square.appendChild(pieceEl);
      }

      if (!isGameOver) {
        square.addEventListener('click', () => {
          handleSquareClick(row, col, boardEl, statusBar, uiState);
        });
      }

      boardEl.appendChild(square);
    }
  }
}

function handleSquareClick(
  row: number,
  col: number,
  boardEl: HTMLElement,
  statusBar: HTMLElement,
  uiState: UIState
): void {
  const { gameState, selectedPosition, legalMovesForSelected } = uiState;
  const { board, activeColor, enPassantTarget, castlingRights } = gameState;

  const clickedPiece = board[row][col];

  // If a piece is already selected
  if (selectedPosition !== null) {
    // If clicking on the same square that is already selected, deselect
    if (selectedPosition.row === row && selectedPosition.col === col) {
      uiState.selectedPosition = null;
      uiState.legalMovesForSelected = [];
      renderBoard(boardEl, statusBar, uiState);
      return;
    }

    // Check if the clicked square is a legal move destination
    const matchingMove = legalMovesForSelected.find(
      (m) => m.to.row === row && m.to.col === col
    );

    if (matchingMove !== undefined) {
      // Execute the move
      try {
        let newState = applyMove(gameState, matchingMove);
        newState = getGameStatus(newState);
        uiState.gameState = newState;
        uiState.selectedPosition = null;
        uiState.legalMovesForSelected = [];
      } catch (err) {
        console.error('Failed to apply move:', err);
        throw err;
      }
      renderBoard(boardEl, statusBar, uiState);
      return;
    }

    // If clicking on another piece of the same color, select it instead
    if (
      clickedPiece !== null &&
      clickedPiece !== undefined &&
      clickedPiece.color === activeColor
    ) {
      const pos: Position = { row, col };
      let moves: Move[] = [];
      try {
        moves = getLegalMoves(board, pos, enPassantTarget, castlingRights);
      } catch (err) {
        console.error('Failed to get legal moves:', err);
        throw err;
      }
      uiState.selectedPosition = pos;
      uiState.legalMovesForSelected = moves;
      renderBoard(boardEl, statusBar, uiState);
      return;
    }

    // Clicked on empty square or opponent piece (not a legal move) -> deselect
    uiState.selectedPosition = null;
    uiState.legalMovesForSelected = [];
    renderBoard(boardEl, statusBar, uiState);
    return;
  }

  // No piece currently selected -- try to select clicked piece
  if (
    clickedPiece !== null &&
    clickedPiece !== undefined &&
    clickedPiece.color === activeColor
  ) {
    const pos: Position = { row, col };
    let moves: Move[] = [];
    try {
      moves = getLegalMoves(board, pos, enPassantTarget, castlingRights);
    } catch (err) {
      console.error('Failed to get legal moves:', err);
      throw err;
    }
    uiState.selectedPosition = pos;
    uiState.legalMovesForSelected = moves;
    renderBoard(boardEl, statusBar, uiState);
  }
}

function injectStyles(): void {
  const styleId = 'chess-ui-styles';
  if (document.getElementById(styleId) !== null) {
    return;
  }

  const style = document.createElement('style');
  style.id = styleId;
  style.className = 'chess-ui-styles';
  style.textContent = `
    .chess-app-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: Arial, sans-serif;
      padding: 16px;
      background: #2c2c2c;
      min-height: 100%;
      box-sizing: border-box;
    }

    .chess-status-bar {
      font-size: 1.2rem;
      font-weight: bold;
      color: #f0d9b5;
      margin-bottom: 12px;
      padding: 8px 16px;
      background: #333;
      border-radius: 6px;
      text-align: center;
      min-width: 300px;
    }

    .chess-board-container {
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      grid-template-rows: repeat(8, 1fr);
      width: min(80vw, 560px);
      height: min(80vw, 560px);
      border: 3px solid #5d4037;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.6);
    }

    .chess-square {
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      position: relative;
      aspect-ratio: 1;
      transition: background-color 0.1s ease;
    }

    .chess-square-light, .light {
      background-color: #f0d9b5;
    }

    .chess-square-dark, .dark {
      background-color: #b58863;
    }

    .chess-square-selected, .selected, .highlight {
      background-color: #7fc97f !important;
    }

    .chess-square-legal, .legal-move, .legal {
      position: relative;
    }

    .chess-square-legal::after, .legal-move::after, .legal::after {
      content: '';
      position: absolute;
      width: 30%;
      height: 30%;
      background: rgba(50, 150, 50, 0.6);
      border-radius: 50%;
      pointer-events: none;
      z-index: 1;
    }

    .chess-piece {
      font-size: clamp(1.5rem, 6vw, 3rem);
      line-height: 1;
      user-select: none;
      cursor: pointer;
      z-index: 2;
      position: relative;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
    }

    .chess-piece-white {
      color: #ffffff;
      text-shadow: 0 0 2px #000, 1px 1px 3px rgba(0,0,0,0.5);
    }

    .chess-piece-black {
      color: #1a1a1a;
      text-shadow: 0 0 1px rgba(255,255,255,0.3), 1px 1px 2px rgba(0,0,0,0.3);
    }

    .chess-square:hover {
      filter: brightness(1.1);
    }
  `;

  document.head.appendChild(style);
}