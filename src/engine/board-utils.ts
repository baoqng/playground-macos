// bloom-deps:
import { Board, Square, Piece, GameState, Color, PieceType, GameStatus, CastlingRights, Move } from '../types/chess-types';

const BOARD_SIZE = 8;

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(null)
  );

  // Place pawns
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[1][col] = { type: PieceType.Pawn, color: Color.Black };
    board[6][col] = { type: PieceType.Pawn, color: Color.White };
  }

  // Back rank piece order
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

  for (let col = 0; col < BOARD_SIZE; col++) {
    board[0][col] = { type: backRankOrder[col], color: Color.Black };
    board[7][col] = { type: backRankOrder[col], color: Color.White };
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('cloneBoard: board must be a 2D array');
  }
  return board.map(row =>
    row.map(piece => (piece !== null ? { ...piece } : null))
  );
}

export function getPieceAt(board: Board, square: Square): Piece | null {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('getPieceAt: board must be a 2D array');
  }
  if (!square || typeof square.row !== 'number' || typeof square.col !== 'number') {
    throw new TypeError('getPieceAt: square must have numeric row and col');
  }
  if (!isValidSquare(square)) {
    return null;
  }
  const row = board[square.row];
  if (!row) return null;
  const piece = row[square.col];
  return piece !== undefined ? piece : null;
}

export function setPieceAt(board: Board, square: Square, piece: Piece | null): Board {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('setPieceAt: board must be a 2D array');
  }
  if (!square || typeof square.row !== 'number' || typeof square.col !== 'number') {
    throw new TypeError('setPieceAt: square must have numeric row and col');
  }
  if (!isValidSquare(square)) {
    throw new Error(`setPieceAt: square (${square.row}, ${square.col}) is out of bounds`);
  }
  const newBoard = cloneBoard(board);
  newBoard[square.row][square.col] = piece !== null ? { ...piece } : null;
  return newBoard;
}

export function isValidSquare(square: Square): boolean {
  if (!square || typeof square.row !== 'number' || typeof square.col !== 'number') {
    return false;
  }
  return (
    square.row >= 0 &&
    square.row < BOARD_SIZE &&
    square.col >= 0 &&
    square.col < BOARD_SIZE
  );
}

export function squareEquals(a: Square, b: Square): boolean {
  if (!a || !b) return false;
  return a.row === b.row && a.col === b.col;
}

export function squareToAlgebraic(square: Square): string {
  if (!square || typeof square.row !== 'number' || typeof square.col !== 'number') {
    throw new TypeError('squareToAlgebraic: square must have numeric row and col');
  }
  if (!isValidSquare(square)) {
    throw new Error(`squareToAlgebraic: square (${square.row}, ${square.col}) is out of bounds`);
  }
  const file = String.fromCharCode('a'.charCodeAt(0) + square.col);
  // row 7 = rank 1 (white's back rank), row 0 = rank 8 (black's back rank)
  const rank = BOARD_SIZE - square.row;
  return `${file}${rank}`;
}

export function algebraicToSquare(notation: string): Square {
  if (typeof notation !== 'string') {
    throw new TypeError('algebraicToSquare: notation must be a string');
  }
  if (notation.length !== 2) {
    throw new Error(`algebraicToSquare: invalid notation "${notation}"`);
  }
  const file = notation[0];
  const rankStr = notation[1];
  if (!file || !rankStr) {
    throw new Error(`algebraicToSquare: invalid notation "${notation}"`);
  }
  const col = file.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = parseInt(rankStr, 10);
  if (isNaN(rank)) {
    throw new Error(`algebraicToSquare: invalid rank in notation "${notation}"`);
  }
  const row = BOARD_SIZE - rank;
  const square: Square = { row, col };
  if (!isValidSquare(square)) {
    throw new Error(`algebraicToSquare: notation "${notation}" is out of bounds`);
  }
  return square;
}

export function createInitialGameState(): GameState {
  const board = createInitialBoard();
  const castlingRights: CastlingRights = {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };
  const initialState: GameState = {
    board,
    currentTurn: Color.White,
    status: GameStatus.Active,
    castlingRights,
    enPassantSquare: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    moveHistory: [],
    capturedPieces: [],
    positionHistory: [],
  };
  const initialHash = hashBoardState(initialState);
  initialState.positionHistory = [initialHash];
  return initialState;
}

export function cloneGameState(state: GameState): GameState {
  if (!state) {
    throw new TypeError('cloneGameState: state must not be null or undefined');
  }
  return {
    board: cloneBoard(state.board),
    currentTurn: state.currentTurn,
    status: state.status,
    castlingRights: { ...state.castlingRights },
    enPassantSquare: state.enPassantSquare !== null && state.enPassantSquare !== undefined
      ? { ...state.enPassantSquare }
      : null,
    halfMoveClock: state.halfMoveClock,
    fullMoveNumber: state.fullMoveNumber,
    moveHistory: state.moveHistory.map(move => ({ ...move })),
    capturedPieces: state.capturedPieces.map(piece => ({ ...piece })),
    positionHistory: [...state.positionHistory],
  };
}

export function hashBoardState(state: GameState): string {
  if (!state) {
    throw new TypeError('hashBoardState: state must not be null or undefined');
  }

  const boardStr = state.board
    .map(row =>
      row
        .map(piece => {
          if (piece === null) return '.';
          const colorChar = piece.color === Color.White ? 'w' : 'b';
          const typeChar = pieceTypeToChar(piece.type);
          return `${colorChar}${typeChar}`;
        })
        .join(',')
    )
    .join('|');

  const castlingStr = [
    state.castlingRights.whiteKingside ? 'K' : '',
    state.castlingRights.whiteQueenside ? 'Q' : '',
    state.castlingRights.blackKingside ? 'k' : '',
    state.castlingRights.blackQueenside ? 'q' : '',
  ].join('') || '-';

  const enPassantStr = state.enPassantSquare !== null && state.enPassantSquare !== undefined
    ? squareToAlgebraic(state.enPassantSquare)
    : '-';

  const turnStr = state.currentTurn === Color.White ? 'w' : 'b';

  return `${boardStr};${turnStr};${castlingStr};${enPassantStr}`;
}

function pieceTypeToChar(type: PieceType): string {
  switch (type) {
    case PieceType.Pawn:   return 'p';
    case PieceType.Knight: return 'n';
    case PieceType.Bishop: return 'b';
    case PieceType.Rook:   return 'r';
    case PieceType.Queen:  return 'q';
    case PieceType.King:   return 'k';
    default:               return '?';
  }
}