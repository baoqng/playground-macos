// bloom-deps:
import { PieceType, PieceColor } from './types';
import type { Square, Board } from './types';

const PIECE_SYMBOLS: Record<PieceColor, Record<PieceType, string>> = {
  [PieceColor.White]: {
    [PieceType.King]: '♔',
    [PieceType.Queen]: '♕',
    [PieceType.Rook]: '♖',
    [PieceType.Bishop]: '♗',
    [PieceType.Knight]: '♘',
    [PieceType.Pawn]: '♙',
  },
  [PieceColor.Black]: {
    [PieceType.King]: '♚',
    [PieceType.Queen]: '♛',
    [PieceType.Rook]: '♜',
    [PieceType.Bishop]: '♝',
    [PieceType.Knight]: '♞',
    [PieceType.Pawn]: '♟',
  },
};

export function getPieceSymbol(type: PieceType, color: PieceColor): string {
  if (typeof type !== 'string' || !Object.values(PieceType).includes(type as PieceType)) {
    throw new TypeError(`Invalid piece type: ${String(type)}`);
  }
  if (typeof color !== 'string' || !Object.values(PieceColor).includes(color as PieceColor)) {
    throw new TypeError(`Invalid piece color: ${String(color)}`);
  }

  const symbol = PIECE_SYMBOLS[color]?.[type];
  if (symbol === undefined) {
    throw new Error(`No symbol found for type=${type}, color=${color}`);
  }
  return symbol;
}

export function getSquareColor(row: number, col: number): 'light' | 'dark' {
  if (typeof row !== 'number' || !Number.isInteger(row)) {
    throw new TypeError(`row must be an integer, got: ${String(row)}`);
  }
  if (typeof col !== 'number' || !Number.isInteger(col)) {
    throw new TypeError(`col must be an integer, got: ${String(col)}`);
  }
  if (row < 0 || row > 7) {
    throw new Error(`row out of bounds: ${row}`);
  }
  if (col < 0 || col > 7) {
    throw new Error(`col out of bounds: ${col}`);
  }

  return (row + col) % 2 === 0 ? 'dark' : 'light';
}

export function createSquareElement(row: number, col: number, piece: Square): HTMLDivElement {
  if (typeof row !== 'number' || !Number.isInteger(row)) {
    throw new TypeError(`row must be an integer, got: ${String(row)}`);
  }
  if (typeof col !== 'number' || !Number.isInteger(col)) {
    throw new TypeError(`col must be an integer, got: ${String(col)}`);
  }
  if (row < 0 || row > 7) {
    throw new Error(`row out of bounds: ${row}`);
  }
  if (col < 0 || col > 7) {
    throw new Error(`col out of bounds: ${col}`);
  }

  const squareEl = document.createElement('div');
  const color = getSquareColor(row, col);
  squareEl.className = `chess-square chess-square--${color}`;
  squareEl.dataset['row'] = String(row);
  squareEl.dataset['col'] = String(col);
  squareEl.dataset['squareColor'] = color;

  const fileLabels = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const rankLabels = ['8', '7', '6', '5', '4', '3', '2', '1'];
  squareEl.setAttribute('aria-label', `${fileLabels[col]}${rankLabels[row]}`);

  if (piece !== null) {
    const pieceEl = document.createElement('div');
    pieceEl.className = `chess-piece chess-piece--${piece.color} chess-piece--${piece.type}`;
    pieceEl.dataset['pieceType'] = piece.type;
    pieceEl.dataset['pieceColor'] = piece.color;

    let symbol = '';
    try {
      symbol = getPieceSymbol(piece.type, piece.color);
    } catch (error) {
      throw new Error(`Failed to get piece symbol for ${piece.type}/${piece.color}: ${String(error)}`);
    }

    pieceEl.textContent = symbol;
    pieceEl.setAttribute('aria-label', `${piece.color} ${piece.type}`);
    pieceEl.setAttribute('role', 'img');
    squareEl.appendChild(pieceEl);
  }

  return squareEl;
}

export function createBoardElement(board: Board): HTMLDivElement {
  if (!Array.isArray(board)) {
    throw new TypeError(`board must be an array, got: ${typeof board}`);
  }
  if (board.length !== 8) {
    throw new Error(`board must have 8 rows, got: ${board.length}`);
  }
  for (let r = 0; r < board.length; r++) {
    if (!Array.isArray(board[r])) {
      throw new TypeError(`board row ${r} must be an array`);
    }
    if (board[r].length !== 8) {
      throw new Error(`board row ${r} must have 8 columns, got: ${board[r].length}`);
    }
  }

  const boardEl = document.createElement('div');
  boardEl.className = 'chess-board';
  boardEl.setAttribute('role', 'grid');
  boardEl.setAttribute('aria-label', 'Chess Board');

  for (let row = 0; row < 8; row++) {
    const rowEl = document.createElement('div');
    rowEl.className = 'chess-board__row';
    rowEl.setAttribute('role', 'row');
    rowEl.dataset['row'] = String(row);

    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      let squareEl: HTMLDivElement;
      try {
        squareEl = createSquareElement(row, col, piece);
      } catch (error) {
        throw new Error(`Failed to create square element at [${row}][${col}]: ${String(error)}`);
      }
      squareEl.setAttribute('role', 'gridcell');
      rowEl.appendChild(squareEl);
    }

    boardEl.appendChild(rowEl);
  }

  return boardEl;
}