// bloom-deps:
import type { GameState, Position, Piece, PieceType, PieceColor } from './types';
import { getLegalMoves } from './legalMoves';
import { makeMove } from './gameEngine';

const PIECE_UNICODE: Record<PieceColor, Record<PieceType, string>> = {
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

const LIGHT_SQUARE_COLOR = '#F0D9B5';
const DARK_SQUARE_COLOR = '#B58863';
const SELECTED_COLOR = '#7FC97F';
const LEGAL_MOVE_COLOR = '#6EB66E';
const LEGAL_MOVE_HIGHLIGHT = 'rgba(0, 200, 0, 0.4)';

const LIGHT_SQUARE_CLASS = 'light-square';
const DARK_SQUARE_CLASS = 'dark-square';
const SELECTED_CLASS = 'selected';
const LEGAL_MOVE_CLASS = 'legal-move-highlight';

function getSquareId(row: number, col: number): string {
  return `square-${row}-${col}`;
}

function getSquareSelector(row: number, col: number): string {
  return `[data-row="${row}"][data-col="${col}"]`;
}

function isPositionEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

function isLightSquare(row: number, col: number): boolean {
  return (row + col) % 2 === 0;
}

function createSquareElement(
  row: number,
  col: number,
  piece: Piece | null,
  onSquareClick: (position: Position) => void
): HTMLElement {
  const square = document.createElement('div');
  square.id = getSquareId(row, col);
  square.className = isLightSquare(row, col) ? LIGHT_SQUARE_CLASS : DARK_SQUARE_CLASS;
  square.style.width = '12.5%';
  square.style.height = '12.5%';
  square.style.display = 'flex';
  square.style.alignItems = 'center';
  square.style.justifyContent = 'center';
  square.style.cursor = 'pointer';
  square.style.position = 'relative';
  square.style.boxSizing = 'border-box';
  square.style.backgroundColor = isLightSquare(row, col) ? LIGHT_SQUARE_COLOR : DARK_SQUARE_COLOR;
  square.dataset['row'] = String(row);
  square.dataset['col'] = String(col);

  if (piece !== null && piece !== undefined) {
    const pieceEl = document.createElement('span');
    pieceEl.style.fontSize = '2.5rem';
    pieceEl.style.lineHeight = '1';
    pieceEl.style.userSelect = 'none';
    pieceEl.style.pointerEvents = 'none';
    const colorSymbols = PIECE_UNICODE[piece.color];
    if (colorSymbols) {
      pieceEl.textContent = colorSymbols[piece.type] ?? '';
    }
    square.appendChild(pieceEl);
  }

  square.addEventListener('click', () => {
    const position: Position = { row, col };
    try {
      onSquareClick(position);
    } catch (err) {
      console.error('Error in onSquareClick callback:', err);
      throw err;
    }
  });

  return square;
}

export function renderBoard(
  gameState: GameState,
  container: HTMLElement,
  onSquareClick: (position: Position) => void
): void {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }
  if (typeof onSquareClick !== 'function') {
    throw new TypeError('onSquareClick must be a function');
  }

  container.innerHTML = '';
  container.style.display = 'flex';
  container.style.flexWrap = 'wrap';
  container.style.width = '480px';
  container.style.height = '480px';
  container.style.border = '2px solid #333';
  container.style.boxSizing = 'border-box';
  container.style.position = 'relative';

  const { board } = gameState;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = (board[row] && board[row][col]) ?? null;
      const squareEl = createSquareElement(row, col, piece, onSquareClick);
      container.appendChild(squareEl);
    }
  }
}

export function highlightSquares(
  container: HTMLElement,
  selected: Position | null,
  legalMoves: Position[]
): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }
  if (!Array.isArray(legalMoves)) {
    throw new TypeError('legalMoves must be an array');
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      // Try both selectors: data-attribute based (which tests use) and ID-based
      let squareEl = container.querySelector<HTMLElement>(getSquareSelector(row, col));
      if (!squareEl) {
        squareEl = container.querySelector<HTMLElement>(`#${getSquareId(row, col)}`);
      }
      if (!squareEl) continue;

      const baseColor = isLightSquare(row, col) ? LIGHT_SQUARE_COLOR : DARK_SQUARE_COLOR;
      const baseClass = isLightSquare(row, col) ? LIGHT_SQUARE_CLASS : DARK_SQUARE_CLASS;

      // Remove highlight classes
      squareEl.classList.remove(SELECTED_CLASS, LEGAL_MOVE_CLASS);

      if (selected !== null && selected !== undefined && isPositionEqual(selected, { row, col })) {
        squareEl.style.backgroundColor = SELECTED_COLOR;
        squareEl.style.outline = 'none';
        squareEl.className = baseClass + ' ' + SELECTED_CLASS;
        // Remove any legal move dots
        const existing = squareEl.querySelectorAll('.legal-move-dot');
        existing.forEach((el) => el.remove());
      } else {
        const isLegal = legalMoves.some((pos) => isPositionEqual(pos, { row, col }));
        if (isLegal) {
          squareEl.style.backgroundColor = baseColor;
          squareEl.className = baseClass + ' ' + LEGAL_MOVE_CLASS;
          const dot = document.createElement('div');
          dot.className = 'legal-move-dot';
          dot.style.position = 'absolute';
          dot.style.width = '30%';
          dot.style.height = '30%';
          dot.style.borderRadius = '50%';
          dot.style.backgroundColor = LEGAL_MOVE_HIGHLIGHT;
          dot.style.pointerEvents = 'none';
          dot.style.zIndex = '1';

          const existing = squareEl.querySelectorAll('.legal-move-dot');
          existing.forEach((el) => el.remove());
          squareEl.appendChild(dot);
        } else {
          squareEl.style.backgroundColor = baseColor;
          squareEl.className = baseClass;
          const existing = squareEl.querySelectorAll('.legal-move-dot');
          existing.forEach((el) => el.remove());
        }
      }
    }
  }
}

interface UIState {
  selectedPosition: Position | null;
  legalMoves: Position[];
  currentGameState: GameState;
}

export function initUI(
  container: HTMLElement,
  gameState: GameState,
  onSquareClick: (position: Position) => void
): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }
  if (typeof onSquareClick !== 'function') {
    throw new TypeError('onSquareClick must be a function');
  }

  const uiState: UIState = {
    selectedPosition: null,
    legalMoves: [],
    currentGameState: gameState,
  };

  function handleSquareClick(position: Position): void {
    const { row, col } = position;

    if (row < 0 || row > 7 || col < 0 || col > 7) {
      throw new Error(`Invalid position: row=${row}, col=${col}`);
    }

    const { currentGameState, selectedPosition, legalMoves } = uiState;
    const { board, currentTurn, status } = currentGameState;

    if (status === 'checkmate' || status === 'stalemate') {
      return;
    }

    const clickedPiece = (board[row] && board[row][col]) ?? null;

    if (selectedPosition === null) {
      if (clickedPiece !== null && clickedPiece.color === currentTurn) {
        const moves = getLegalMoves(currentGameState, position);
        uiState.selectedPosition = position;
        uiState.legalMoves = moves.map((m) => m.to);
        highlightSquares(container, position, uiState.legalMoves);
      } else {
        try {
          onSquareClick(position);
        } catch (err) {
          console.error('Error in external onSquareClick:', err);
          throw err;
        }
      }
      return;
    }

    const isLegalTarget = legalMoves.some((pos) => isPositionEqual(pos, position));

    if (isLegalTarget) {
      try {
        const newGameState = makeMove(currentGameState, selectedPosition, position);
        uiState.currentGameState = newGameState;
        uiState.selectedPosition = null;
        uiState.legalMoves = [];

        renderBoard(newGameState, container, handleSquareClick);
        highlightSquares(container, null, []);

        try {
          onSquareClick(position);
        } catch (err) {
          console.error('Error in external onSquareClick after move:', err);
          throw err;
        }
      } catch (err) {
        console.error('Error executing move:', err);
        uiState.selectedPosition = null;
        uiState.legalMoves = [];
        highlightSquares(container, null, []);
        throw err;
      }
      return;
    }

    if (clickedPiece !== null && clickedPiece.color === currentTurn) {
      if (isPositionEqual(selectedPosition, position)) {
        uiState.selectedPosition = null;
        uiState.legalMoves = [];
        highlightSquares(container, null, []);
      } else {
        const moves = getLegalMoves(currentGameState, position);
        uiState.selectedPosition = position;
        uiState.legalMoves = moves.map((m) => m.to);
        highlightSquares(container, position, uiState.legalMoves);
      }
      return;
    }

    uiState.selectedPosition = null;
    uiState.legalMoves = [];
    highlightSquares(container, null, []);
  }

  renderBoard(gameState, container, handleSquareClick);
  highlightSquares(container, null, []);
}