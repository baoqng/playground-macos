// bloom-deps:
import { Board, Piece, PieceColor, PieceType, Position } from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  const backRankOrder: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  // White back rank: row 7
  for (let col = 0; col < 8; col++) {
    board[7][col] = {
      type: backRankOrder[col],
      color: PieceColor.White,
      hasMoved: false,
    };
  }

  // White pawns: row 6
  for (let col = 0; col < 8; col++) {
    board[6][col] = {
      type: PieceType.Pawn,
      color: PieceColor.White,
      hasMoved: false,
    };
  }

  // Black pawns: row 1
  for (let col = 0; col < 8; col++) {
    board[1][col] = {
      type: PieceType.Pawn,
      color: PieceColor.Black,
      hasMoved: false,
    };
  }

  // Black back rank: row 0
  for (let col = 0; col < 8; col++) {
    board[0][col] = {
      type: backRankOrder[col],
      color: PieceColor.Black,
      hasMoved: false,
    };
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('cloneBoard: board must be a valid Board (2D array)');
  }

  return board.map((row) =>
    row.map((piece) => {
      if (piece === null) return null;
      return { ...piece };
    })
  );
}

export function getPieceAt(board: Board, position: Position): Piece | null {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('getPieceAt: board must be a valid Board');
  }
  if (position === null || position === undefined) {
    throw new TypeError('getPieceAt: position must not be null or undefined');
  }

  if (!isPositionValid(position)) {
    return null;
  }

  const row = board[position.row];
  if (!row) return null;

  const piece = row[position.col];
  return piece !== undefined ? piece : null;
}

export function setPieceAt(board: Board, position: Position, piece: Piece | null): void {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('setPieceAt: board must be a valid Board');
  }
  if (position === null || position === undefined) {
    throw new TypeError('setPieceAt: position must not be null or undefined');
  }
  if (!isPositionValid(position)) {
    throw new Error(`setPieceAt: position (${position.row}, ${position.col}) is out of bounds`);
  }

  board[position.row][position.col] = piece;
}

export function removePieceAt(board: Board, position: Position): void {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('removePieceAt: board must be a valid Board');
  }
  if (position === null || position === undefined) {
    throw new TypeError('removePieceAt: position must not be null or undefined');
  }
  if (!isPositionValid(position)) {
    throw new Error(`removePieceAt: position (${position.row}, ${position.col}) is out of bounds`);
  }

  board[position.row][position.col] = null;
}

export function isPositionValid(position: Position): boolean {
  if (position === null || position === undefined) {
    return false;
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    return false;
  }
  return position.row >= 0 && position.row <= 7 && position.col >= 0 && position.col <= 7;
}

export function positionToAlgebraic(position: Position): string {
  if (position === null || position === undefined) {
    throw new TypeError('positionToAlgebraic: position must not be null or undefined');
  }
  if (!isPositionValid(position)) {
    throw new Error(
      `positionToAlgebraic: position (${position.row}, ${position.col}) is out of bounds`
    );
  }

  const file = String.fromCharCode('a'.charCodeAt(0) + position.col);
  const rank = String(8 - position.row);
  return `${file}${rank}`;
}

export function algebraicToPosition(algebraic: string): Position {
  if (algebraic === null || algebraic === undefined) {
    throw new TypeError('algebraicToPosition: algebraic must not be null or undefined');
  }
  if (typeof algebraic !== 'string') {
    throw new TypeError('algebraicToPosition: algebraic must be a string');
  }
  if (algebraic.length !== 2) {
    throw new Error(
      `algebraicToPosition: invalid algebraic notation "${algebraic}", expected format like "e4"`
    );
  }

  const file = algebraic[0].toLowerCase();
  const rank = algebraic[1];

  if (file < 'a' || file > 'h') {
    throw new Error(
      `algebraicToPosition: invalid file "${file}", must be between 'a' and 'h'`
    );
  }

  const rankNum = parseInt(rank, 10);
  if (isNaN(rankNum) || rankNum < 1 || rankNum > 8) {
    throw new Error(
      `algebraicToPosition: invalid rank "${rank}", must be between 1 and 8`
    );
  }

  const col = file.charCodeAt(0) - 'a'.charCodeAt(0);
  const row = 8 - rankNum;

  return { row, col };
}

export function areSamePosition(a: Position, b: Position): boolean {
  if (a === null || a === undefined) {
    throw new TypeError('areSamePosition: position a must not be null or undefined');
  }
  if (b === null || b === undefined) {
    throw new TypeError('areSamePosition: position b must not be null or undefined');
  }

  return a.row === b.row && a.col === b.col;
}