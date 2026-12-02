// bloom-deps:
import { Board, PieceColor, PieceType, Position, Square } from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  // Black pieces occupy rows 0-1
  const blackBackRow: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: blackBackRow[col], color: PieceColor.Black };
  }
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: PieceType.Pawn, color: PieceColor.Black };
  }

  // White pieces occupy rows 6-7
  const whiteBackRow: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: PieceColor.White };
  }
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: whiteBackRow[col], color: PieceColor.White };
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  if (!Array.isArray(board)) {
    throw new TypeError('cloneBoard: board must be an array');
  }
  return board.map((row) => {
    if (!Array.isArray(row)) {
      throw new TypeError('cloneBoard: each row must be an array');
    }
    return row.map((square) => {
      if (square === null) return null;
      return { type: square.type, color: square.color };
    });
  });
}

export function getPieceAt(board: Board, position: Position): Square {
  if (!Array.isArray(board)) {
    throw new TypeError('getPieceAt: board must be an array');
  }
  if (position === null || typeof position !== 'object') {
    throw new TypeError('getPieceAt: position must be a non-null object');
  }
  const { row, col } = position;
  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('getPieceAt: position row and col must be numbers');
  }
  if (!isInBounds(position)) {
    throw new Error(`getPieceAt: position (${row}, ${col}) is out of bounds`);
  }
  return board[row][col];
}

export function setPieceAt(board: Board, position: Position, piece: Square): void {
  if (!Array.isArray(board)) {
    throw new TypeError('setPieceAt: board must be an array');
  }
  if (position === null || typeof position !== 'object') {
    throw new TypeError('setPieceAt: position must be a non-null object');
  }
  const { row, col } = position;
  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('setPieceAt: position row and col must be numbers');
  }
  if (!isInBounds(position)) {
    throw new Error(`setPieceAt: position (${row}, ${col}) is out of bounds`);
  }
  if (piece !== null) {
    if (typeof piece !== 'object') {
      throw new TypeError('setPieceAt: piece must be a Piece object or null');
    }
    if (!Object.values(PieceType).includes(piece.type as PieceType)) {
      throw new Error(`setPieceAt: invalid piece type "${piece.type}"`);
    }
    if (!Object.values(PieceColor).includes(piece.color as PieceColor)) {
      throw new Error(`setPieceAt: invalid piece color "${piece.color}"`);
    }
  }
  board[row][col] = piece;
}

export function isInBounds(position: Position): boolean {
  if (position === null || typeof position !== 'object') {
    return false;
  }
  const { row, col } = position;
  if (typeof row !== 'number' || typeof col !== 'number') {
    return false;
  }
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}