export enum PieceType {
  King = 'king',
  Queen = 'queen',
  Rook = 'rook',
  Bishop = 'bishop',
  Knight = 'knight',
  Pawn = 'pawn'
}

export enum Color {
  White = 'white',
  Black = 'black'
}

export enum MoveType {
  Normal = 'normal',
  DoublePawnPush = 'doublePawnPush',
  EnPassant = 'enPassant',
  CastleKingside = 'castleKingside',
  CastleQueenside = 'castleQueenside',
  Promotion = 'promotion'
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
  color: Color;
  hasMoved: boolean;
}

export type BoardState = (Piece | null)[][];

export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  capturedPiece: Piece | null;
  moveType: MoveType;
  promotionPiece?: PieceType;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface GameState {
  board: BoardState;
  currentTurn: Color;
  moveHistory: Move[];
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  status: GameStatus;
  halfMoveClock: number;
  fullMoveNumber: number;
}

export function createInitialBoard(): BoardState {
  const board: BoardState = Array.from({ length: 8 }, () => Array(8).fill(null));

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
    board[0][col] = { type: backRankOrder[col], color: Color.White, hasMoved: false };
    board[1][col] = { type: PieceType.Pawn, color: Color.White, hasMoved: false };
    board[6][col] = { type: PieceType.Pawn, color: Color.Black, hasMoved: false };
    board[7][col] = { type: backRankOrder[col], color: Color.Black, hasMoved: false };
  }

  return board;
}

export function createInitialCastlingRights(): CastlingRights {
  return {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: Color.White,
    moveHistory: [],
    castlingRights: createInitialCastlingRights(),
    enPassantTarget: null,
    status: GameStatus.Active,
    halfMoveClock: 0,
    fullMoveNumber: 1,
  };
}

export function positionsEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

export function isValidPosition(pos: Position): boolean {
  return pos.row >= 0 && pos.row <= 7 && pos.col >= 0 && pos.col <= 7;
}

export function cloneBoard(board: BoardState): BoardState {
  return board.map(row =>
    row.map(cell => (cell === null ? null : { ...cell }))
  );
}

export function cloneGameState(state: GameState): GameState {
  return {
    board: cloneBoard(state.board),
    currentTurn: state.currentTurn,
    moveHistory: state.moveHistory.map(m => ({ ...m })),
    castlingRights: { ...state.castlingRights },
    enPassantTarget: state.enPassantTarget ? { ...state.enPassantTarget } : null,
    status: state.status,
    halfMoveClock: state.halfMoveClock,
    fullMoveNumber: state.fullMoveNumber,
  };
}

export function getOpponentColor(color: Color): Color {
  return color === Color.White ? Color.Black : Color.White;
}