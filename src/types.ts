// bloom-deps:

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

export type PieceColor = 'white' | 'black';

export interface Piece {
  type: PieceType;
  color: PieceColor;
}

export interface Position {
  row: number;
  col: number;
}

export type Board = (Piece | null)[][];

export interface Move {
  from: Position;
  to: Position;
  capturedPiece?: Piece | null;
  isEnPassant?: boolean;
  isCastling?: boolean;
  isPromotion?: boolean;
  promotionPiece?: PieceType;
}

export type GameStatus = 'active' | 'check' | 'checkmate' | 'stalemate';

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface GameState {
  board: Board;
  currentTurn: PieceColor;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  status: GameStatus;
  moveHistory: Move[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

/**
 * Board dimension.
 * Row 0 = rank 8 (Black back rank / screen-top)
 * Row 7 = rank 1 (White back rank / screen-bottom)
 */
export const BOARD_SIZE = 8 as const;

/** Row indices for each color's back rank (screen-coordinate system). */
export const BLACK_BACK_RANK = 0 as const;
export const BLACK_PAWN_START_ROW = 1 as const;
export const BLACK_PROMOTION_ROW = 7 as const;

export const WHITE_BACK_RANK = 7 as const;
export const WHITE_PAWN_START_ROW = 6 as const;
export const WHITE_PROMOTION_ROW = 0 as const;

/**
 * Direction a pawn moves in row-index space.
 * White pawns move toward row 0 (up the screen → rank increases).
 * Black pawns move toward row 7 (down the screen → rank decreases).
 */
export const WHITE_PAWN_DIRECTION = -1 as const;
export const BLACK_PAWN_DIRECTION = 1 as const;

/** Column indices for castling bookkeeping. */
export const COL_A = 0 as const;
export const COL_B = 1 as const;
export const COL_C = 2 as const;
export const COL_D = 3 as const;
export const COL_E = 4 as const;
export const COL_F = 5 as const;
export const COL_G = 6 as const;
export const COL_H = 7 as const;

/** Castling rook source columns. */
export const KINGSIDE_ROOK_COL = COL_H;
export const QUEENSIDE_ROOK_COL = COL_A;

/** King starting column. */
export const KING_START_COL = COL_E;

/** Castled king destination columns. */
export const KINGSIDE_KING_DEST_COL = COL_G;
export const QUEENSIDE_KING_DEST_COL = COL_C;

/** Castled rook destination columns. */
export const KINGSIDE_ROOK_DEST_COL = COL_F;
export const QUEENSIDE_ROOK_DEST_COL = COL_D;

/** Upper bound for numeric guards (kept ≤ for inclusive checks). */
export const MAX_TOTAL = 1000 as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Returns true when the given row/col pair lies within the 8×8 board.
 */
export function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

/**
 * Returns the pawn movement direction (+1 or -1 in row space) for the given
 * color.  White moves toward lower row indices; Black toward higher ones.
 */
export function pawnDirection(color: PieceColor): 1 | -1 {
  return color === 'white' ? WHITE_PAWN_DIRECTION : BLACK_PAWN_DIRECTION;
}

/**
 * Returns the row from which a pawn of the given color can make a double-step
 * advance.
 */
export function pawnStartRow(color: PieceColor): number {
  return color === 'white' ? WHITE_PAWN_START_ROW : BLACK_PAWN_START_ROW;
}

/**
 * Returns the row on which a pawn of the given color must be promoted.
 */
export function pawnPromotionRow(color: PieceColor): number {
  return color === 'white' ? WHITE_PROMOTION_ROW : BLACK_PROMOTION_ROW;
}

/**
 * Returns the back-rank row for the given color (where the king, rooks, etc.
 * start).
 */
export function backRank(color: PieceColor): number {
  return color === 'white' ? WHITE_BACK_RANK : BLACK_BACK_RANK;
}

/**
 * Creates an empty 8×8 board filled with null.
 */
export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from<null>({ length: BOARD_SIZE }).fill(null)
  );
}

/**
 * Returns the default castling rights at game start (all rights granted).
 */
export function defaultCastlingRights(): CastlingRights {
  return {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };
}

/**
 * Returns the opponent's color.
 */
export function oppositeColor(color: PieceColor): PieceColor {
  return color === 'white' ? 'black' : 'white';
}

/**
 * Deep-clones a Board (2-D array of Piece | null).
 */
export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell === null ? null : { ...cell })));
}

/**
 * Creates an initial game board with all 32 pieces in their standard starting
 * positions.
 *
 * Row 0 (screen-top)  → Black back rank
 * Row 1               → Black pawns
 * Rows 2-5            → Empty
 * Row 6               → White pawns
 * Row 7 (screen-bottom) → White back rank
 */
export function createInitialBoard(): Board {
  const board = createEmptyBoard();

  const backRankOrder: PieceType[] = [
    'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook',
  ];

  // Black back rank — row 0
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[BLACK_BACK_RANK][col] = { type: backRankOrder[col], color: 'black' };
  }

  // Black pawns — row 1
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[BLACK_PAWN_START_ROW][col] = { type: 'pawn', color: 'black' };
  }

  // White pawns — row 6
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[WHITE_PAWN_START_ROW][col] = { type: 'pawn', color: 'white' };
  }

  // White back rank — row 7
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[WHITE_BACK_RANK][col] = { type: backRankOrder[col], color: 'white' };
  }

  return board;
}

/**
 * Returns the initial GameState for a new game.
 */
export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: 'white',
    castlingRights: defaultCastlingRights(),
    enPassantTarget: null,
    status: 'active',
    moveHistory: [],
  };
}