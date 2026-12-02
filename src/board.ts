// bloom-deps:
import { Board, PieceColor, PieceType, Position, Square } from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  const backRankOrder: PieceType[] = [
    PieceType.ROOK,
    PieceType.KNIGHT,
    PieceType.BISHOP,
    PieceType.QUEEN,
    PieceType.KING,
    PieceType.BISHOP,
    PieceType.KNIGHT,
    PieceType.ROOK,
  ];

  // Black occupies rows 0-1
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: PieceColor.BLACK };
    board[1][col] = { type: PieceType.PAWN, color: PieceColor.BLACK };
  }

  // White occupies rows 6-7
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.PAWN, color: PieceColor.WHITE };
    board[7][col] = { type: backRankOrder[col], color: PieceColor.WHITE };
  }

  // Rows 2-5 remain null (already initialized)
  return board;
}

export function cloneBoard(board: Board): Board {
  return board.map(row =>
    row.map(square => (square === null ? null : { ...square }))
  );
}

export function getPieceAt(board: Board, pos: Position): Square {
  if (!isInBounds(pos)) {
    throw new Error(`Position out of bounds: ${posToString(pos)}`);
  }
  return board[pos.row][pos.col];
}

export function setPieceAt(board: Board, pos: Position, piece: Square): void {
  if (!isInBounds(pos)) {
    throw new Error(`Position out of bounds: ${posToString(pos)}`);
  }
  board[pos.row][pos.col] = piece;
}

export function isInBounds(pos: Position): boolean {
  return pos.row >= 0 && pos.row <= 7 && pos.col >= 0 && pos.col <= 7;
}

export function posToString(pos: Position): string {
  const colLetter = String.fromCharCode('a'.charCodeAt(0) + pos.col);
  const rowNumber = 8 - pos.row;
  return `${colLetter}${rowNumber}`;
}

export function stringToPos(str: string): Position {
  if (typeof str !== 'string') {
    throw new TypeError(`Expected a string, got ${typeof str}`);
  }
  if (!/^[a-h][1-8]$/.test(str)) {
    throw new Error(`Invalid position string: "${str}". Expected format like "e4".`);
  }
  const col = str.charCodeAt(0) - 'a'.charCodeAt(0);
  const row = 8 - parseInt(str[1], 10);
  return { row, col };
}