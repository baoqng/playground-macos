import { Board, Piece, PieceColor, PieceType, Position, Square } from './types';

export function createEmptyBoard(): Board {
  const board: Board = [];
  for (let row = 0; row < 8; row++) {
    board[row] = [];
    for (let col = 0; col < 8; col++) {
      board[row][col] = null;
    }
  }
  return board;
}

export function createInitialBoard(): Board {
  const board = createEmptyBoard();

  // White occupies rows 0-1
  // Black occupies rows 6-7

  const backRankOrder: PieceType[] = [
    'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'
  ];

  // White back rank: row 0
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: 'white' };
  }

  // White pawns: row 1
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'white' };
  }

  // Black pawns: row 6
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'black' };
  }

  // Black back rank: row 7
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankOrder[col], color: 'black' };
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  const cloned: Board = [];
  for (let row = 0; row < board.length; row++) {
    if (!Array.isArray(board[row])) {
      throw new TypeError(`board[${row}] must be an array`);
    }
    cloned[row] = [];
    for (let col = 0; col < board[row].length; col++) {
      const square = board[row][col];
      if (square === null) {
        cloned[row][col] = null;
      } else {
        cloned[row][col] = { type: square.type, color: square.color };
      }
    }
  }
  return cloned;
}

export function getPieceAt(board: Board, position: Position): Square {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (
    position === null ||
    position === undefined ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must have numeric row and col properties');
  }
  const { row, col } = position;
  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error(`Position (${row}, ${col}) is out of bounds`);
  }
  return board[row][col];
}

export function setPieceAt(board: Board, position: Position, piece: Square): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (
    position === null ||
    position === undefined ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must have numeric row and col properties');
  }
  const { row, col } = position;
  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error(`Position (${row}, ${col}) is out of bounds`);
  }
  if (piece !== null) {
    if (typeof piece !== 'object') {
      throw new TypeError('piece must be a Piece object or null');
    }
    const validTypes: PieceType[] = ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king'];
    const validColors: PieceColor[] = ['white', 'black'];
    if (!validTypes.includes(piece.type)) {
      throw new Error(`Invalid piece type: ${piece.type}`);
    }
    if (!validColors.includes(piece.color)) {
      throw new Error(`Invalid piece color: ${piece.color}`);
    }
  }
  board[row][col] = piece;
}