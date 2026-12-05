// bloom-deps:

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type PieceColor = 'white' | 'black';
export type GameStatus = 'active' | 'check' | 'checkmate' | 'stalemate';

export interface Piece {
  type: PieceType;
  color: PieceColor;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  capturedPiece?: Piece | null;
  isEnPassant?: boolean;
  isCastling?: boolean;
  isPromotion?: boolean;
  promotionPiece?: PieceType;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  currentTurn: PieceColor;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  moveHistory: Move[];
  gameStatus: GameStatus;
}

export function createInitialBoard(): Board {
  // row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  // Black back rank — row 0
  const blackBackRank: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: blackBackRank[col], color: 'black' };
  }

  // Black pawns — row 1
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'black' };
  }

  // Empty rows 2–5
  for (let row = 2; row <= 5; row++) {
    for (let col = 0; col < 8; col++) {
      board[row][col] = null;
    }
  }

  // White pawns — row 6
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'white' };
  }

  // White back rank — row 7
  const whiteBackRank: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: whiteBackRank[col], color: 'white' };
  }

  return board;
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: 'white',
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    moveHistory: [],
    gameStatus: 'active',
  };
}