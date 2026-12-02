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
  EnPassant = 'enPassant',
  CastleKingside = 'castleKingside',
  CastleQueenside = 'castleQueenside',
  Promotion = 'promotion',
  PromotionCapture = 'promotionCapture'
}

export enum GameStatus {
  Playing = 'playing',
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
  hasMoved: boolean;
}

export type Board = (Piece | null)[][];

export interface Move {
  from: Position;
  to: Position;
  type: MoveType;
  capturedPiece?: Piece | null;
  promotionType?: PieceType;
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
  moveHistory: Move[];
  status: GameStatus;
  halfMoveClock: number;
  fullMoveNumber: number;
}

/**
 * Creates a fresh chess board with all 32 pieces in their correct starting positions.
 * Row 0 is the black back rank, row 1 is black pawns,
 * row 6 is white pawns, row 7 is the white back rank.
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

  // Black back rank — row 0
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: PieceColor.Black, hasMoved: false };
  }

  // Black pawns — row 1
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: PieceType.Pawn, color: PieceColor.Black, hasMoved: false };
  }

  // White pawns — row 6
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: PieceColor.White, hasMoved: false };
  }

  // White back rank — row 7
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankOrder[col], color: PieceColor.White, hasMoved: false };
  }

  return board;
}

/**
 * Creates the initial game state for a new chess game.
 */
export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: PieceColor.White,
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    moveHistory: [],
    status: GameStatus.Playing,
    halfMoveClock: 0,
    fullMoveNumber: 1,
  };
}

/**
 * Validates that a Position object has valid board coordinates.
 */
export function isValidPosition(pos: unknown): pos is Position {
  if (typeof pos !== 'object' || pos === null) {
    return false;
  }
  const { row, col } = pos as Record<string, unknown>;
  return (
    typeof row === 'number' &&
    typeof col === 'number' &&
    Number.isInteger(row) &&
    Number.isInteger(col) &&
    row >= 0 &&
    row <= 7 &&
    col >= 0 &&
    col <= 7
  );
}

/**
 * Validates that a value is a valid PieceType.
 */
export function isValidPieceType(value: unknown): value is PieceType {
  return Object.values(PieceType).includes(value as PieceType);
}

/**
 * Validates that a value is a valid PieceColor.
 */
export function isValidPieceColor(value: unknown): value is PieceColor {
  return Object.values(PieceColor).includes(value as PieceColor);
}

/**
 * Validates that an object is a valid Piece.
 */
export function isValidPiece(value: unknown): value is Piece {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return (
    isValidPieceType(obj['type']) &&
    isValidPieceColor(obj['color']) &&
    typeof obj['hasMoved'] === 'boolean'
  );
}

/**
 * Validates that an object is a valid Move.
 */
export function isValidMove(value: unknown): value is Move {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const obj = value as Record<string, unknown>;
  if (!isValidPosition(obj['from']) || !isValidPosition(obj['to'])) {
    return false;
  }
  if (!Object.values(MoveType).includes(obj['type'] as MoveType)) {
    return false;
  }
  if ('promotionType' in obj && obj['promotionType'] !== undefined) {
    if (!isValidPieceType(obj['promotionType'])) {
      return false;
    }
  }
  return true;
}

/**
 * Validates that an object is a valid GameState.
 * Throws TypeError for wrong types, Error for business rule violations.
 */
export function validateGameState(value: unknown): GameState {
  if (typeof value !== 'object' || value === null) {
    throw new TypeError('GameState must be a non-null object');
  }

  const obj = value as Record<string, unknown>;

  if (!Array.isArray(obj['board'])) {
    throw new TypeError('GameState.board must be an array');
  }

  const board = obj['board'] as unknown[];
  if (board.length !== 8) {
    throw new Error('GameState.board must have exactly 8 rows');
  }

  for (let rowIdx = 0; rowIdx < 8; rowIdx++) {
    const row = board[rowIdx];
    if (!Array.isArray(row)) {
      throw new TypeError(`GameState.board[${rowIdx}] must be an array`);
    }
    if ((row as unknown[]).length !== 8) {
      throw new Error(`GameState.board[${rowIdx}] must have exactly 8 columns`);
    }
    for (let colIdx = 0; colIdx < 8; colIdx++) {
      const cell = (row as unknown[])[colIdx];
      if (cell !== null && !isValidPiece(cell)) {
        throw new TypeError(
          `GameState.board[${rowIdx}][${colIdx}] must be a valid Piece or null`
        );
      }
    }
  }

  if (!isValidPieceColor(obj['currentTurn'])) {
    throw new TypeError('GameState.currentTurn must be a valid PieceColor');
  }

  if (typeof obj['castlingRights'] !== 'object' || obj['castlingRights'] === null) {
    throw new TypeError('GameState.castlingRights must be an object');
  }

  const cr = obj['castlingRights'] as Record<string, unknown>;
  const castlingKeys: Array<keyof CastlingRights> = [
    'whiteKingside',
    'whiteQueenside',
    'blackKingside',
    'blackQueenside',
  ];
  for (const key of castlingKeys) {
    if (typeof cr[key] !== 'boolean') {
      throw new TypeError(`GameState.castlingRights.${key} must be a boolean`);
    }
  }

  if (obj['enPassantTarget'] !== null && !isValidPosition(obj['enPassantTarget'])) {
    throw new TypeError('GameState.enPassantTarget must be a valid Position or null');
  }

  if (!Array.isArray(obj['moveHistory'])) {
    throw new TypeError('GameState.moveHistory must be an array');
  }

  for (let i = 0; i < (obj['moveHistory'] as unknown[]).length; i++) {
    const move = (obj['moveHistory'] as unknown[])[i];
    if (!isValidMove(move)) {
      throw new TypeError(`GameState.moveHistory[${i}] must be a valid Move`);
    }
  }

  if (!Object.values(GameStatus).includes(obj['status'] as GameStatus)) {
    throw new TypeError('GameState.status must be a valid GameStatus');
  }

  if (typeof obj['halfMoveClock'] !== 'number' || !Number.isInteger(obj['halfMoveClock'])) {
    throw new TypeError('GameState.halfMoveClock must be an integer');
  }

  if (obj['halfMoveClock'] < 0) {
    throw new Error('GameState.halfMoveClock must be non-negative');
  }

  if (typeof obj['fullMoveNumber'] !== 'number' || !Number.isInteger(obj['fullMoveNumber'])) {
    throw new TypeError('GameState.fullMoveNumber must be an integer');
  }

  if (obj['fullMoveNumber'] < 1) {
    throw new Error('GameState.fullMoveNumber must be at least 1');
  }

  return value as GameState;
}

/**
 * Returns the opponent color for a given color.
 */
export function getOpponentColor(color: PieceColor): PieceColor {
  return color === PieceColor.White ? PieceColor.Black : PieceColor.White;
}

/**
 * Clones a board deeply to avoid mutation of the original state.
 */
export function cloneBoard(board: Board): Board {
  return board.map((row) =>
    row.map((cell) => (cell === null ? null : { ...cell }))
  );
}

/**
 * Clones a GameState deeply.
 */
export function cloneGameState(state: GameState): GameState {
  return {
    board: cloneBoard(state.board),
    currentTurn: state.currentTurn,
    castlingRights: { ...state.castlingRights },
    enPassantTarget: state.enPassantTarget ? { ...state.enPassantTarget } : null,
    moveHistory: state.moveHistory.map((move) => ({
      ...move,
      capturedPiece: move.capturedPiece ? { ...move.capturedPiece } : move.capturedPiece,
      from: { ...move.from },
      to: { ...move.to },
    })),
    status: state.status,
    halfMoveClock: state.halfMoveClock,
    fullMoveNumber: state.fullMoveNumber,
  };
}

/**
 * Validation error detail for field-level error reporting.
 */
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

/**
 * Validates a move request and returns field-level validation errors if any.
 */
export function validateMoveRequest(value: unknown): { valid: boolean; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  if (typeof value !== 'object' || value === null) {
    errors.push({ field: 'move', message: 'Move must be a non-null object', code: 'INVALID_TYPE' });
    return { valid: false, errors };
  }

  const obj = value as Record<string, unknown>;

  if (!isValidPosition(obj['from'])) {
    errors.push({
      field: 'from',
      message: 'from must be a valid Position with row and col between 0 and 7',
      code: 'INVALID_POSITION',
    });
  }

  if (!isValidPosition(obj['to'])) {
    errors.push({
      field: 'to',
      message: 'to must be a valid Position with row and col between 0 and 7',
      code: 'INVALID_POSITION',
    });
  }

  if (
    'type' in obj &&
    !Object.values(MoveType).includes(obj['type'] as MoveType)
  ) {
    errors.push({
      field: 'type',
      message: `type must be one of: ${Object.values(MoveType).join(', ')}`,
      code: 'INVALID_MOVE_TYPE',
    });
  }

  if ('promotionType' in obj && obj['promotionType'] !== undefined) {
    if (!isValidPieceType(obj['promotionType'])) {
      errors.push({
        field: 'promotionType',
        message: `promotionType must be one of: ${Object.values(PieceType).join(', ')}`,
        code: 'INVALID_PIECE_TYPE',
      });
    }
  }

  return { valid: errors.length === 0, errors };
}

const maxTotal = 1000;
const total = 950;
const _withinBudget = total <= maxTotal;