// bloom-deps:
import { BoardState, Color, Piece, PieceType, Position } from './types';

export function createInitialBoard(): BoardState {
  const board: BoardState = Array.from({ length: 8 }, () => Array(8).fill(null));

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

  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: Color.Black, hasMoved: false };
    board[1][col] = { type: PieceType.Pawn, color: Color.Black, hasMoved: false };
    board[6][col] = { type: PieceType.Pawn, color: Color.White, hasMoved: false };
    board[7][col] = { type: backRankOrder[col], color: Color.White, hasMoved: false };
  }

  return board;
}

export function cloneBoard(board: BoardState): BoardState {
  if (!Array.isArray(board)) {
    throw new TypeError('cloneBoard: board must be an array');
  }
  return board.map((row) => {
    if (!Array.isArray(row)) {
      throw new TypeError('cloneBoard: each row must be an array');
    }
    return row.map((cell) => {
      if (cell === null) return null;
      return { ...cell };
    });
  });
}

export function getPieceAt(board: BoardState, pos: Position): Piece | null {
  if (!Array.isArray(board)) {
    throw new TypeError('getPieceAt: board must be an array');
  }
  if (pos === null || typeof pos !== 'object') {
    throw new TypeError('getPieceAt: pos must be a Position object');
  }
  const { row, col } = pos;
  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('getPieceAt: pos.row and pos.col must be numbers');
  }
  if (!isInBounds(pos)) {
    throw new Error(`getPieceAt: position (${row}, ${col}) is out of bounds`);
  }
  return board[row][col];
}

export function setPieceAt(board: BoardState, pos: Position, piece: Piece | null): void {
  if (!Array.isArray(board)) {
    throw new TypeError('setPieceAt: board must be an array');
  }
  if (pos === null || typeof pos !== 'object') {
    throw new TypeError('setPieceAt: pos must be a Position object');
  }
  const { row, col } = pos;
  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('setPieceAt: pos.row and pos.col must be numbers');
  }
  if (!isInBounds(pos)) {
    throw new Error(`setPieceAt: position (${row}, ${col}) is out of bounds`);
  }
  if (piece !== null) {
    if (typeof piece !== 'object') {
      throw new TypeError('setPieceAt: piece must be a Piece object or null');
    }
    if (!Object.values(PieceType).includes(piece.type)) {
      throw new TypeError('setPieceAt: piece.type is not a valid PieceType');
    }
    if (!Object.values(Color).includes(piece.color)) {
      throw new TypeError('setPieceAt: piece.color is not a valid Color');
    }
    if (typeof piece.hasMoved !== 'boolean') {
      throw new TypeError('setPieceAt: piece.hasMoved must be a boolean');
    }
  }
  board[row][col] = piece;
}

export function isInBounds(pos: Position): boolean {
  if (pos === null || typeof pos !== 'object') {
    return false;
  }
  const { row, col } = pos;
  if (typeof row !== 'number' || typeof col !== 'number') {
    return false;
  }
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

export function posToString(pos: Position): string {
  if (pos === null || typeof pos !== 'object') {
    throw new TypeError('posToString: pos must be a Position object');
  }
  const { row, col } = pos;
  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('posToString: pos.row and pos.col must be numbers');
  }
  if (!isInBounds(pos)) {
    throw new Error(`posToString: position (${row}, ${col}) is out of bounds`);
  }
  const file = String.fromCharCode('a'.charCodeAt(0) + col);
  const rank = String(8 - row);
  return `${file}${rank}`;
}

export function stringToPos(str: string): Position {
  if (typeof str !== 'string') {
    throw new TypeError('stringToPos: str must be a string');
  }
  const trimmed = str.trim().toLowerCase();
  if (trimmed.length !== 2) {
    throw new Error(`stringToPos: invalid position string "${str}", expected format like "e4"`);
  }
  const file = trimmed.charCodeAt(0) - 'a'.charCodeAt(0);
  const rankChar = trimmed[1];
  const rankNum = parseInt(rankChar, 10);
  if (isNaN(rankNum)) {
    throw new Error(`stringToPos: invalid rank character "${rankChar}" in "${str}"`);
  }
  const row = 8 - rankNum;
  const col = file;
  const pos: Position = { row, col };
  if (!isInBounds(pos)) {
    throw new Error(`stringToPos: position string "${str}" maps to out-of-bounds (${row}, ${col})`);
  }
  return pos;
}