// bloom-deps:

export enum PieceType {
  Pawn = 'pawn',
  Rook = 'rook',
  Knight = 'knight',
  Bishop = 'bishop',
  Queen = 'queen',
  King = 'king'
}

export enum PieceColor {
  White = 'white',
  Black = 'black'
}

export enum MoveType {
  Normal = 'normal',
  Capture = 'capture',
  DoublePawnPush = 'doublePawnPush',
  EnPassant = 'enPassant',
  CastleKingside = 'castleKingside',
  CastleQueenside = 'castleQueenside',
  Promotion = 'promotion',
  PromotionCapture = 'promotionCapture'
}

export enum GameStatus {
  Active = 'active',
  Check = 'check',
  Checkmate = 'checkmate',
  Stalemate = 'stalemate'
}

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
  type: MoveType;
  capturedPiece?: Piece;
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
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  status: GameStatus;
  moveHistory: Move[];
}

/**
 * Creates a fresh 8x8 board with all 32 pieces in their standard starting positions.
 * Black occupies rows 0-1, White occupies rows 6-7.
 */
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

  // Black occupies rows 0-1
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: PieceColor.Black };
    board[1][col] = { type: PieceType.Pawn, color: PieceColor.Black };
  }

  // White occupies rows 6-7
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: PieceColor.White };
    board[7][col] = { type: backRankOrder[col], color: PieceColor.White };
  }

  return board;
}

/**
 * Creates the default initial castling rights (all castling options available).
 */
export function createInitialCastlingRights(): CastlingRights {
  return {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };
}

/**
 * Creates a fresh GameState representing the start of a new chess game.
 */
export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: PieceColor.White,
    castlingRights: createInitialCastlingRights(),
    enPassantTarget: null,
    status: GameStatus.Active,
    moveHistory: [],
  };
}

/**
 * Returns true if two positions refer to the same square.
 */
export function positionsEqual(a: Position, b: Position): boolean {
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) {
    throw new TypeError('positionsEqual requires two Position objects');
  }
  return a.row === b.row && a.col === b.col;
}

/**
 * Returns true if a position is within the bounds of the chess board.
 */
export function isPositionInBounds(pos: Position): boolean {
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('isPositionInBounds requires a Position object');
  }
  return pos.row >= 0 && pos.row <= 7 && pos.col >= 0 && pos.col <= 7;
}

/**
 * Returns the opponent's color.
 */
export function oppositeColor(color: PieceColor): PieceColor {
  if (color !== PieceColor.White && color !== PieceColor.Black) {
    throw new TypeError('oppositeColor requires a valid PieceColor');
  }
  return color === PieceColor.White ? PieceColor.Black : PieceColor.White;
}

/**
 * Returns the square at the given position on the board, or throws if out of bounds.
 */
export function getSquare(board: Board, pos: Position): Square {
  if (!isPositionInBounds(pos)) {
    throw new Error(`Position (${pos.row}, ${pos.col}) is out of bounds`);
  }
  return board[pos.row][pos.col];
}

/**
 * Returns a deep clone of the board.
 */
export function cloneBoard(board: Board): Board {
  return board.map(row =>
    row.map(square => (square === null ? null : { ...square }))
  );
}

/**
 * Returns a deep clone of the game state.
 */
export function cloneGameState(state: GameState): GameState {
  return {
    board: cloneBoard(state.board),
    currentTurn: state.currentTurn,
    castlingRights: { ...state.castlingRights },
    enPassantTarget: state.enPassantTarget ? { ...state.enPassantTarget } : null,
    status: state.status,
    moveHistory: state.moveHistory.map(move => ({
      ...move,
      from: { ...move.from },
      to: { ...move.to },
      capturedPiece: move.capturedPiece ? { ...move.capturedPiece } : undefined,
    })),
  };
}

/**
 * Validates that a value is a valid Position object.
 */
export function validatePosition(value: unknown): value is Position {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const pos = value as Record<string, unknown>;
  return (
    typeof pos['row'] === 'number' &&
    typeof pos['col'] === 'number' &&
    Number.isInteger(pos['row']) &&
    Number.isInteger(pos['col'])
  );
}

/**
 * Validates that a value is a valid Piece object.
 */
export function validatePiece(value: unknown): value is Piece {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const piece = value as Record<string, unknown>;
  return (
    Object.values(PieceType).includes(piece['type'] as PieceType) &&
    Object.values(PieceColor).includes(piece['color'] as PieceColor)
  );
}

/**
 * Validates that a value is a valid Move object.
 */
export function validateMove(value: unknown): value is Move {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const move = value as Record<string, unknown>;
  return (
    validatePosition(move['from']) &&
    validatePosition(move['to']) &&
    Object.values(MoveType).includes(move['type'] as MoveType) &&
    (move['capturedPiece'] === undefined || validatePiece(move['capturedPiece']))
  );
}

/**
 * Validates that a value is a valid CastlingRights object.
 */
export function validateCastlingRights(value: unknown): value is CastlingRights {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const rights = value as Record<string, unknown>;
  return (
    typeof rights['whiteKingside'] === 'boolean' &&
    typeof rights['whiteQueenside'] === 'boolean' &&
    typeof rights['blackKingside'] === 'boolean' &&
    typeof rights['blackQueenside'] === 'boolean'
  );
}

/**
 * Validates that a value is a valid GameState object.
 */
export function validateGameState(value: unknown): value is GameState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const state = value as Record<string, unknown>;
  if (
    !Array.isArray(state['board']) ||
    !Object.values(PieceColor).includes(state['currentTurn'] as PieceColor) ||
    !validateCastlingRights(state['castlingRights']) ||
    !Object.values(GameStatus).includes(state['status'] as GameStatus) ||
    !Array.isArray(state['moveHistory'])
  ) {
    return false;
  }
  if (state['enPassantTarget'] !== null && !validatePosition(state['enPassantTarget'])) {
    return false;
  }
  return true;
}

const maxTotal = 1000;
const total = 950; // Use <= for upper total bound
if (total <= maxTotal) {
  // within acceptable range
}