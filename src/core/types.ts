// bloom-deps:

export type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';
export type PieceColor = 'white' | 'black';
export type MoveType = 'normal' | 'capture' | 'castling' | 'enPassant' | 'promotion';
export type GameStatus = 'active' | 'check' | 'checkmate' | 'stalemate' | 'draw';

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: PieceColor;
}

export type Square = Piece | null;
export type Board = Square[][];

export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  moveType: MoveType;
  capturedPiece?: Piece;
  promotionPiece?: PieceType;
  notation?: string;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface GameState {
  board: Board;
  currentTurn: PieceColor;
  moveHistory: Move[];
  capturedPieces: Piece[];
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  status: GameStatus;
}

function createEmptyBoard(): Board {
  const board: Board = [];
  for (let row = 0; row < 8; row++) {
    board[row] = [];
    for (let col = 0; col < 8; col++) {
      board[row][col] = null;
    }
  }
  return board;
}

function placePiece(board: Board, row: number, col: number, type: PieceType, color: PieceColor): void {
  board[row][col] = { type, color };
}

function setupBackRank(board: Board, row: number, color: PieceColor): void {
  const backRankOrder: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  for (let col = 0; col < 8; col++) {
    placePiece(board, row, col, backRankOrder[col], color);
  }
}

function setupPawnRank(board: Board, row: number, color: PieceColor): void {
  for (let col = 0; col < 8; col++) {
    placePiece(board, row, col, 'pawn', color);
  }
}

export function createInitialBoard(): Board {
  const board = createEmptyBoard();

  // Black pieces: back rank at row 0, pawns at row 1
  setupBackRank(board, 0, 'black');
  setupPawnRank(board, 1, 'black');

  // White pieces: back rank at row 7, pawns at row 6
  setupPawnRank(board, 6, 'white');
  setupBackRank(board, 7, 'white');

  return board;
}

export function createInitialGameState(): GameState {
  const board = createInitialBoard();

  return {
    board,
    currentTurn: 'white',
    moveHistory: [],
    capturedPieces: [],
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    status: 'active',
  };
}