// bloom-deps:
import { GameState, Position, Piece, PieceType, Color } from '../types';
import { getPieceSymbol } from './pieceSymbol';

const VALID_COLORS: Color[] = ['white', 'black'];
const VALID_PIECE_TYPES: PieceType[] = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];

function validateContainer(container: HTMLElement): void {
  if (!(container instanceof Element)) {
    throw new TypeError('container must be a valid DOM Element');
  }
}

function validateGameState(gameState: GameState): void {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState is null or undefined');
  }
  if (!Array.isArray(gameState.board)) {
    throw new TypeError('gameState.board is not an array');
  }
  if (gameState.board.length !== 8) {
    throw new RangeError('gameState.board must have exactly 8 rows');
  }
  for (let row = 0; row < 8; row++) {
    if (!Array.isArray(gameState.board[row])) {
      throw new RangeError(`gameState.board[${row}] is not an array`);
    }
    if (gameState.board[row].length !== 8) {
      throw new RangeError(`gameState.board[${row}] must have exactly 8 columns`);
    }
    for (let col = 0; col < 8; col++) {
      const piece = gameState.board[row][col];
      if (piece !== null && piece !== undefined) {
        validatePiece(piece, row, col);
      }
    }
  }
}

function validatePiece(piece: Piece, row: number, col: number): void {
  if (!VALID_COLORS.includes(piece.color)) {
    throw new TypeError(
      `Invalid piece color '${piece.color}' at [${row}][${col}]. Must be 'white' or 'black'.`
    );
  }
  if (!VALID_PIECE_TYPES.includes(piece.type)) {
    throw new TypeError(
      `Invalid piece type '${piece.type}' at [${row}][${col}]. Must be one of: ${VALID_PIECE_TYPES.join(', ')}.`
    );
  }
}

function validateHighlights(highlights: Position[]): void {
  if (!Array.isArray(highlights)) {
    throw new TypeError('highlights is not an array');
  }
  for (let i = 0; i < highlights.length; i++) {
    const pos = highlights[i];
    if (pos === null || pos === undefined) {
      throw new TypeError(`highlights[${i}] is null or undefined`);
    }
    if (typeof pos.row !== 'number' || typeof pos.col !== 'number') {
      throw new TypeError(`highlights[${i}] must have numeric row and col properties`);
    }
    if (pos.row < 0 || pos.row > 7) {
      throw new RangeError(`highlights[${i}].row (${pos.row}) is outside [0,7]`);
    }
    if (pos.col < 0 || pos.col > 7) {
      throw new RangeError(`highlights[${i}].col (${pos.col}) is outside [0,7]`);
    }
  }
}

function validateOnSquareClick(onSquareClick: (position: Position) => void): void {
  if (typeof onSquareClick !== 'function') {
    throw new TypeError('onSquareClick must be a function');
  }
}

export function renderBoard(
  container: HTMLElement,
  gameState: GameState,
  highlights: Position[],
  onSquareClick: (position: Position) => void
): void {
  validateContainer(container);
  validateGameState(gameState);
  validateHighlights(highlights);
  validateOnSquareClick(onSquareClick);

  const highlightSet = new Set<string>(
    highlights.map((pos) => `${pos.row},${pos.col}`)
  );

  // Clear existing children
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }

  const boardElement = document.createElement('div');
  boardElement.className = 'chess-board';
  boardElement.style.display = 'grid';
  boardElement.style.gridTemplateColumns = 'repeat(8, 1fr)';
  boardElement.style.gridTemplateRows = 'repeat(8, 1fr)';

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement('div');
      const isLight = (row + col) % 2 === 0;
      const isHighlighted = highlightSet.has(`${row},${col}`);

      square.className = isLight ? 'square light' : 'square dark';

      if (isHighlighted) {
        square.classList.add('highlight');
      }

      square.dataset.row = String(row);
      square.dataset.col = String(col);

      const piece = gameState.board[row][col];
      if (piece !== null && piece !== undefined) {
        const pieceElement = document.createElement('span');
        pieceElement.className = `piece piece-${piece.color} piece-${piece.type}`;
        pieceElement.textContent = getPieceSymbol(piece);
        square.appendChild(pieceElement);
      }

      const capturedRow = row;
      const capturedCol = col;
      square.addEventListener('click', () => {
        onSquareClick({ row: capturedRow, col: capturedCol });
      });

      boardElement.appendChild(square);
    }
  }

  container.appendChild(boardElement);
}