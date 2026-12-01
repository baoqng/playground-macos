import { Board, Position, Piece, PieceColor, Square } from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => new Array(8).fill(null));

  // Black pieces (row 0)
  board[0][0] = { type: 'rook', color: 'black' };
  board[0][1] = { type: 'knight', color: 'black' };
  board[0][2] = { type: 'bishop', color: 'black' };
  board[0][3] = { type: 'queen', color: 'black' };
  board[0][4] = { type: 'king', color: 'black' };
  board[0][5] = { type: 'bishop', color: 'black' };
  board[0][6] = { type: 'knight', color: 'black' };
  board[0][7] = { type: 'rook', color: 'black' };

  // Black pawns (row 1)
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'black' };
  }

  // White pawns (row 6)
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'white' };
  }

  // White pieces (row 7)
  board[7][0] = { type: 'rook', color: 'white' };
  board[7][1] = { type: 'knight', color: 'white' };
  board[7][2] = { type: 'bishop', color: 'white' };
  board[7][3] = { type: 'queen', color: 'white' };
  board[7][4] = { type: 'king', color: 'white' };
  board[7][5] = { type: 'bishop', color: 'white' };
  board[7][6] = { type: 'knight', color: 'white' };
  board[7][7] = { type: 'rook', color: 'white' };

  return board;
}

export function getPieceAt(board: Board, position: Position): Square {
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position.row and position.col must be numbers');
  }
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (!isInBounds(position)) {
    return null;
  }
  const row = board[position.row];
  if (!Array.isArray(row)) {
    return null;
  }
  const square = row[position.col];
  return square !== undefined ? square : null;
}

export function setPieceAt(board: Board, position: Position, piece: Square): Board {
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position.row and position.col must be numbers');
  }
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (!isInBounds(position)) {
    throw new Error(`Position (${position.row}, ${position.col}) is out of bounds`);
  }
  const newBoard = cloneBoard(board);
  newBoard[position.row][position.col] = piece;
  return newBoard;
}

export function isInBounds(position: Position): boolean {
  if (typeof position !== 'object' || position === null) {
    return false;
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    return false;
  }
  return (
    position.row >= 0 &&
    position.row < 8 &&
    position.col >= 0 &&
    position.col < 8
  );
}

export function cloneBoard(board: Board): Board {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  return board.map((row) => {
    if (!Array.isArray(row)) {
      return new Array(8).fill(null);
    }
    return row.map((square) => {
      if (square === null || square === undefined) {
        return null;
      }
      return { type: square.type, color: square.color };
    });
  });
}

export function positionToAlgebraic(position: Position): string {
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position.row and position.col must be numbers');
  }
  if (!isInBounds(position)) {
    throw new Error(`Position (${position.row}, ${position.col}) is out of bounds`);
  }
  const file = String.fromCharCode('a'.charCodeAt(0) + position.col);
  const rank = String(8 - position.row);
  return `${file}${rank}`;
}

export function algebraicToPosition(algebraic: string): Position {
  if (typeof algebraic !== 'string') {
    throw new TypeError('algebraic must be a string');
  }
  if (algebraic.length !== 2) {
    throw new Error(`Invalid algebraic notation: "${algebraic}"`);
  }
  const file = algebraic[0].toLowerCase();
  const rank = algebraic[1];
  const col = file.charCodeAt(0) - 'a'.charCodeAt(0);
  const row = 8 - parseInt(rank, 10);
  if (
    isNaN(row) ||
    col < 0 ||
    col > 7 ||
    row < 0 ||
    row > 7
  ) {
    throw new Error(`Invalid algebraic notation: "${algebraic}"`);
  }
  return { row, col };
}

export function getKingPosition(board: Board, color: PieceColor): Position {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }
  for (let row = 0; row < board.length; row++) {
    const boardRow = board[row];
    if (!Array.isArray(boardRow)) {
      continue;
    }
    for (let col = 0; col < boardRow.length; col++) {
      const square = boardRow[col];
      if (square !== null && square !== undefined) {
        if (square.type === 'king' && square.color === color) {
          return { row, col };
        }
      }
    }
  }
  throw new Error(`King not found for color: ${color}`);
}

export function getAllPiecesOfColor(
  board: Board,
  color: PieceColor
): { piece: Piece; position: Position }[] {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }
  const pieces: { piece: Piece; position: Position }[] = [];
  for (let row = 0; row < board.length; row++) {
    const boardRow = board[row];
    if (!Array.isArray(boardRow)) {
      continue;
    }
    for (let col = 0; col < boardRow.length; col++) {
      const square = boardRow[col];
      if (square !== null && square !== undefined) {
        if (square.color === color) {
          pieces.push({
            piece: { type: square.type, color: square.color },
            position: { row, col },
          });
        }
      }
    }
  }
  return pieces;
}

export function countPieces(board: Board): { white: number; black: number; total: number } {
  const allWhite = getAllPiecesOfColor(board, 'white');
  const allBlack = getAllPiecesOfColor(board, 'black');
  return {
    white: allWhite.length,
    black: allBlack.length,
    total: allWhite.length + allBlack.length,
  };
}

export function isEmpty(board: Board, position: Position): boolean {
  return getPieceAt(board, position) === null;
}

export function isOpponentPiece(board: Board, position: Position, color: PieceColor): boolean {
  const piece = getPieceAt(board, position);
  if (piece === null) return false;
  return piece.color !== color;
}

export function isFriendlyPiece(board: Board, position: Position, color: PieceColor): boolean {
  const piece = getPieceAt(board, position);
  if (piece === null) return false;
  return piece.color === color;
}