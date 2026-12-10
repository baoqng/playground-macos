// bloom-deps:

export type Color = 'white' | 'black';
export type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';

export interface Piece {
  color: Color;
  type: PieceType;
}

export interface Square {
  row: number;
  col: number;
}

export interface Move {
  from: Square;
  to: Square;
  isEnPassant?: boolean;
  isCastling?: boolean;
  isPromotion?: boolean;
  capturedPiece?: Piece | null;
}

export type Board = (Piece | null)[][];

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface GameState {
  board: Board;
  activeColor: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Square | null;
  capturedPieces: Piece[];
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  selectedSquare: Square | null;
  legalMovesForSelected: Move[];
}

export const INITIAL_BOARD: Board = [
  [
    { color: 'black', type: 'rook' },
    { color: 'black', type: 'knight' },
    { color: 'black', type: 'bishop' },
    { color: 'black', type: 'queen' },
    { color: 'black', type: 'king' },
    { color: 'black', type: 'bishop' },
    { color: 'black', type: 'knight' },
    { color: 'black', type: 'rook' },
  ],
  [
    { color: 'black', type: 'pawn' },
    { color: 'black', type: 'pawn' },
    { color: 'black', type: 'pawn' },
    { color: 'black', type: 'pawn' },
    { color: 'black', type: 'pawn' },
    { color: 'black', type: 'pawn' },
    { color: 'black', type: 'pawn' },
    { color: 'black', type: 'pawn' },
  ],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [
    { color: 'white', type: 'pawn' },
    { color: 'white', type: 'pawn' },
    { color: 'white', type: 'pawn' },
    { color: 'white', type: 'pawn' },
    { color: 'white', type: 'pawn' },
    { color: 'white', type: 'pawn' },
    { color: 'white', type: 'pawn' },
    { color: 'white', type: 'pawn' },
  ],
  [
    { color: 'white', type: 'rook' },
    { color: 'white', type: 'knight' },
    { color: 'white', type: 'bishop' },
    { color: 'white', type: 'queen' },
    { color: 'white', type: 'king' },
    { color: 'white', type: 'bishop' },
    { color: 'white', type: 'knight' },
    { color: 'white', type: 'rook' },
  ],
];

export const PIECE_UNICODE: {
  white: { king: string; queen: string; rook: string; bishop: string; knight: string; pawn: string };
  black: { king: string; queen: string; rook: string; bishop: string; knight: string; pawn: string };
} = {
  white: {
    king: '♔',
    queen: '♕',
    rook: '♖',
    bishop: '♗',
    knight: '♘',
    pawn: '♙',
  },
  black: {
    king: '♚',
    queen: '♛',
    rook: '♜',
    bishop: '♝',
    knight: '♞',
    pawn: '♟',
  },
};

export const CSS_CLASSES: {
  lightSquare: string;
  darkSquare: string;
  selected: string;
  legalMove: string;
  inCheck: string;
  piece: string;
  board: string;
  capturedArea: string;
  statusBar: string;
  square: string;
} = {
  lightSquare: 'light-square',
  darkSquare: 'dark-square',
  selected: 'selected',
  legalMove: 'legal-move',
  inCheck: 'in-check',
  piece: 'piece',
  board: 'chess-board',
  capturedArea: 'captured-area',
  statusBar: 'status-bar',
  square: 'square',
};

export function inBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

export function squaresEqual(a: Square, b: Square): boolean {
  return a.row === b.row && a.col === b.col;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) =>
    row.map((cell) => (cell === null ? null : { color: cell.color, type: cell.type }))
  );
}

export function createInitialGameState(): GameState {
  return {
    board: cloneBoard(INITIAL_BOARD),
    activeColor: 'white',
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    capturedPieces: [],
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    selectedSquare: null,
    legalMovesForSelected: [],
  };
}