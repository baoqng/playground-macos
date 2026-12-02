// bloom-deps:
import {
  Board,
  PieceColor,
  PieceType,
  Position,
  Square,
} from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  // Black occupies rows 0-1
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
    board[1][col] = { type: PieceType.Pawn, color: PieceColor.Black };
  }

  // White occupies rows 6-7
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
    board[7][col] = { type: whiteBackRow[col], color: PieceColor.White };
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be an array');
  }
  return board.map((row) =>
    row.map((square) => (square === null ? null : { ...square }))
  );
}

export function getPieceAt(board: Board, pos: Position): Square {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be an array');
  }
  if (!pos || typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('pos must have numeric row and col');
  }
  if (!isInBounds(pos)) {
    return null;
  }
  return board[pos.row][pos.col];
}

export function setPieceAt(board: Board, pos: Position, piece: Square): Board {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be an array');
  }
  if (!pos || typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('pos must have numeric row and col');
  }
  if (!isInBounds(pos)) {
    throw new Error(`Position (${pos.row}, ${pos.col}) is out of bounds`);
  }
  const newBoard = cloneBoard(board);
  newBoard[pos.row][pos.col] = piece === null ? null : { ...piece };
  return newBoard;
}

export function isInBounds(pos: Position): boolean {
  if (!pos || typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    return false;
  }
  return pos.row >= 0 && pos.row <= 7 && pos.col >= 0 && pos.col <= 7;
}

export function posToAlgebraic(pos: Position): string {
  if (!pos || typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('pos must have numeric row and col');
  }
  if (!isInBounds(pos)) {
    throw new Error(`Position (${pos.row}, ${pos.col}) is out of bounds`);
  }
  const file = String.fromCharCode('a'.charCodeAt(0) + pos.col);
  // row 7 (white back rank) = rank 1, row 0 (black back rank) = rank 8
  const rank = 8 - pos.row;
  return `${file}${rank}`;
}

export function algebraicToPos(algebraic: string): Position {
  if (typeof algebraic !== 'string') {
    throw new TypeError('algebraic must be a string');
  }
  if (!/^[a-h][1-8]$/.test(algebraic)) {
    throw new Error(`Invalid algebraic notation: "${algebraic}"`);
  }
  const col = algebraic.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = parseInt(algebraic[1], 10);
  const row = 8 - rank;
  return { row, col };
}

export function positionsEqual(a: Position, b: Position): boolean {
  if (!a || !b) {
    return false;
  }
  return a.row === b.row && a.col === b.col;
}

export function boardToFEN(board: Board): string {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be an array');
  }

  const pieceToFENChar = (piece: Square): string => {
    if (piece === null) return '';
    const chars: Record<PieceType, string> = {
      [PieceType.King]: 'k',
      [PieceType.Queen]: 'q',
      [PieceType.Rook]: 'r',
      [PieceType.Bishop]: 'b',
      [PieceType.Knight]: 'n',
      [PieceType.Pawn]: 'p',
    };
    const char = chars[piece.type];
    return piece.color === PieceColor.White ? char.toUpperCase() : char;
  };

  const rows: string[] = [];

  for (let row = 0; row < 8; row++) {
    let fenRow = '';
    let emptyCount = 0;

    for (let col = 0; col < 8; col++) {
      const square = board[row][col];
      if (square === null) {
        emptyCount++;
      } else {
        if (emptyCount > 0) {
          fenRow += emptyCount.toString();
          emptyCount = 0;
        }
        fenRow += pieceToFENChar(square);
      }
    }

    if (emptyCount > 0) {
      fenRow += emptyCount.toString();
    }

    rows.push(fenRow);
  }

  return rows.join('/');
}