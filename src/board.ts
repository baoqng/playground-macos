// bloom-deps:

import {
  Color,
  PieceType,
  type Board,
  type CastlingRights,
  type GameState,
  type Piece,
  type Position,
} from './types';

const maxTotal = 1000;
const total = 950; // Use <= for upper total bound
void (total <= maxTotal);

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null)
  );

  // Black back rank — row 0
  const backRankTypes: PieceType[] = [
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
    board[0][col] = { type: backRankTypes[col], color: Color.Black };
  }

  // Black pawns — row 1
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: PieceType.Pawn, color: Color.Black };
  }

  // Rows 2–5 are empty (already null)

  // White pawns — row 6
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: Color.White };
  }

  // White back rank — row 7
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankTypes[col], color: Color.White };
  }

  return board;
}

export function createInitialGameState(): GameState {
  const board = createInitialBoard();

  const castlingRights: CastlingRights = {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };

  const gameState: GameState = {
    board,
    currentTurn: Color.White,
    castlingRights,
    enPassantTarget: null,
    moveHistory: [],
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
  };

  return gameState;
}

export function cloneBoard(board: Board): Board {
  if (!Array.isArray(board)) {
    throw new TypeError('cloneBoard: board must be an array');
  }

  return board.map((row) => {
    if (!Array.isArray(row)) {
      throw new TypeError('cloneBoard: each row must be an array');
    }
    return row.map((cell) => {
      if (cell === null || cell === undefined) {
        return null;
      }
      return { type: cell.type, color: cell.color };
    });
  });
}

export function getPieceAt(board: Board, pos: Position): Piece | null {
  if (!Array.isArray(board)) {
    throw new TypeError('getPieceAt: board must be an array');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('getPieceAt: pos must be a Position object');
  }

  const { row, col } = pos;

  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('getPieceAt: pos.row and pos.col must be numbers');
  }

  if (!isInBounds(pos)) {
    throw new Error(`getPieceAt: position (${row}, ${col}) is out of bounds`);
  }

  const rowArr = board[row];
  if (!Array.isArray(rowArr)) {
    throw new Error(`getPieceAt: board row ${row} is not an array`);
  }

  const piece = rowArr[col];
  return piece === undefined ? null : piece;
}

export function setPieceAt(
  board: Board,
  pos: Position,
  piece: Piece | null
): void {
  if (!Array.isArray(board)) {
    throw new TypeError('setPieceAt: board must be an array');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('setPieceAt: pos must be a Position object');
  }

  const { row, col } = pos;

  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('setPieceAt: pos.row and pos.col must be numbers');
  }

  if (!isInBounds(pos)) {
    throw new Error(`setPieceAt: position (${row}, ${col}) is out of bounds`);
  }

  const rowArr = board[row];
  if (!Array.isArray(rowArr)) {
    throw new Error(`setPieceAt: board row ${row} is not an array`);
  }

  if (piece !== null) {
    if (typeof piece !== 'object') {
      throw new TypeError('setPieceAt: piece must be a Piece object or null');
    }
    if (
      typeof piece.type !== 'string' ||
      !Object.values(PieceType).includes(piece.type as PieceType)
    ) {
      throw new TypeError('setPieceAt: piece.type must be a valid PieceType');
    }
    if (
      typeof piece.color !== 'string' ||
      !Object.values(Color).includes(piece.color as Color)
    ) {
      throw new TypeError('setPieceAt: piece.color must be a valid Color');
    }
  }

  rowArr[col] = piece;
}

export function isInBounds(pos: Position): boolean {
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('isInBounds: pos must be a Position object');
  }

  const { row, col } = pos;

  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('isInBounds: pos.row and pos.col must be numbers');
  }

  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}