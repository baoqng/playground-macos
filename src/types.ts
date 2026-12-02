// bloom-deps:

export enum Color {
  White = 'white',
  Black = 'black'
}

export enum PieceType {
  Pawn = 'pawn',
  Rook = 'rook',
  Knight = 'knight',
  Bishop = 'bishop',
  Queen = 'queen',
  King = 'king'
}

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export type Square = Piece | null;

export type Board = Square[][];

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface Move {
  from: Position;
  to: Position;
  promotion?: PieceType;
  isEnPassant?: boolean;
  isCastling?: boolean;
  capturedPiece?: Piece | null;
}

export enum GameStatusType {
  Ongoing = 'ongoing',
  Check = 'check',
  Checkmate = 'checkmate',
  Stalemate = 'stalemate'
}

export interface GameState {
  board: Board;
  currentTurn: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  status: GameStatusType;
}

export interface MoveResult {
  success: boolean;
  gameState: GameState;
  move?: Move;
  message?: string;
}

export function isPosition(value: unknown): value is Position {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['row'] === 'number' &&
    typeof candidate['col'] === 'number' &&
    Number.isInteger(candidate['row']) &&
    Number.isInteger(candidate['col'])
  );
}

export function isPiece(value: unknown): value is Piece {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    Object.values(PieceType).includes(candidate['type'] as PieceType) &&
    Object.values(Color).includes(candidate['color'] as Color)
  );
}

export function isMove(value: unknown): value is Move {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  if (!isPosition(candidate['from']) || !isPosition(candidate['to'])) {
    return false;
  }
  if (
    candidate['promotion'] !== undefined &&
    !Object.values(PieceType).includes(candidate['promotion'] as PieceType)
  ) {
    return false;
  }
  if (
    candidate['isEnPassant'] !== undefined &&
    typeof candidate['isEnPassant'] !== 'boolean'
  ) {
    return false;
  }
  if (
    candidate['isCastling'] !== undefined &&
    typeof candidate['isCastling'] !== 'boolean'
  ) {
    return false;
  }
  return true;
}

export function isCastlingRights(value: unknown): value is CastlingRights {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['whiteKingside'] === 'boolean' &&
    typeof candidate['whiteQueenside'] === 'boolean' &&
    typeof candidate['blackKingside'] === 'boolean' &&
    typeof candidate['blackQueenside'] === 'boolean'
  );
}

export function isValidBoardPosition(pos: Position): boolean {
  return (
    pos.row >= 0 &&
    pos.row <= 7 &&
    pos.col >= 0 &&
    pos.col <= 7
  );
}

export function isValidBoard(value: unknown): value is Board {
  if (!Array.isArray(value)) {
    return false;
  }
  if (value.length !== 8) {
    return false;
  }
  for (const row of value) {
    if (!Array.isArray(row) || row.length !== 8) {
      return false;
    }
    for (const square of row) {
      if (square !== null && !isPiece(square)) {
        return false;
      }
    }
  }
  return true;
}

export function isGameState(value: unknown): value is GameState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    isValidBoard(candidate['board']) &&
    Object.values(Color).includes(candidate['currentTurn'] as Color) &&
    isCastlingRights(candidate['castlingRights']) &&
    (candidate['enPassantTarget'] === null || isPosition(candidate['enPassantTarget'])) &&
    typeof candidate['halfMoveClock'] === 'number' &&
    typeof candidate['fullMoveNumber'] === 'number' &&
    Object.values(GameStatusType).includes(candidate['status'] as GameStatusType)
  );
}

export function createInitialCastlingRights(): CastlingRights {
  return {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };
}

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null)
  );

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

  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: Color.Black };
    board[1][col] = { type: PieceType.Pawn, color: Color.Black };
    board[6][col] = { type: PieceType.Pawn, color: Color.White };
    board[7][col] = { type: backRankOrder[col], color: Color.White };
  }

  return board;
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: Color.White,
    castlingRights: createInitialCastlingRights(),
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    status: GameStatusType.Ongoing,
  };
}

export function normalizePosition(input: unknown): Position {
  if (typeof input !== 'object' || input === null) {
    throw new TypeError('Position must be a non-null object');
  }

  const candidate = input as Record<string, unknown>;

  const row = typeof candidate['row'] === 'string'
    ? parseInt(candidate['row'], 10)
    : candidate['row'];

  const col = typeof candidate['col'] === 'string'
    ? parseInt(candidate['col'], 10)
    : candidate['col'];

  if (typeof row !== 'number' || typeof col !== 'number' || isNaN(row) || isNaN(col)) {
    throw new TypeError('Position row and col must be numeric');
  }

  if (!Number.isInteger(row) || !Number.isInteger(col)) {
    throw new TypeError('Position row and col must be integers');
  }

  return { row, col };
}

export function validatePosition(pos: Position): void {
  if (!isValidBoardPosition(pos)) {
    throw new Error(
      `Position out of bounds: row=${pos.row}, col=${pos.col}. Must be in range [0, 7].`
    );
  }
}

export function validateMove(move: unknown): Move {
  if (typeof move !== 'object' || move === null) {
    throw new TypeError('Move must be a non-null object');
  }

  if (!isMove(move)) {
    throw new TypeError('Invalid move shape: missing or invalid from/to positions or optional fields');
  }

  validatePosition(move.from);
  validatePosition(move.to);

  if (
    move.from.row === move.to.row &&
    move.from.col === move.to.col
  ) {
    throw new Error('Move from and to positions must be different');
  }

  return move;
}

export function validateColor(value: unknown): Color {
  if (typeof value !== 'string') {
    throw new TypeError('Color must be a string');
  }
  if (!Object.values(Color).includes(value as Color)) {
    throw new Error(`Invalid color: "${value}". Must be one of: ${Object.values(Color).join(', ')}`);
  }
  return value as Color;
}

export function validatePieceType(value: unknown): PieceType {
  if (typeof value !== 'string') {
    throw new TypeError('PieceType must be a string');
  }
  if (!Object.values(PieceType).includes(value as PieceType)) {
    throw new Error(`Invalid piece type: "${value}". Must be one of: ${Object.values(PieceType).join(', ')}`);
  }
  return value as PieceType;
}

export function cloneBoard(board: Board): Board {
  return board.map(row =>
    row.map(square => (square === null ? null : { ...square }))
  );
}

export function cloneGameState(state: GameState): GameState {
  return {
    board: cloneBoard(state.board),
    currentTurn: state.currentTurn,
    castlingRights: { ...state.castlingRights },
    enPassantTarget: state.enPassantTarget ? { ...state.enPassantTarget } : null,
    halfMoveClock: state.halfMoveClock,
    fullMoveNumber: state.fullMoveNumber,
    status: state.status,
  };
}

export function oppositeColor(color: Color): Color {
  return color === Color.White ? Color.Black : Color.White;
}

export function getSquare(board: Board, pos: Position): Square {
  if (!isValidBoardPosition(pos)) {
    throw new Error(`Cannot get square at out-of-bounds position: row=${pos.row}, col=${pos.col}`);
  }
  return board[pos.row][pos.col];
}

export function setSquare(board: Board, pos: Position, square: Square): void {
  if (!isValidBoardPosition(pos)) {
    throw new Error(`Cannot set square at out-of-bounds position: row=${pos.row}, col=${pos.col}`);
  }
  board[pos.row][pos.col] = square;
}