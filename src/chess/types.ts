// bloom-deps:

export enum Color {
  White = 'white',
  Black = 'black'
}

export enum PieceType {
  King = 'king',
  Queen = 'queen',
  Rook = 'rook',
  Bishop = 'bishop',
  Knight = 'knight',
  Pawn = 'pawn'
}

export interface Piece {
  color: Color;
  type: PieceType;
}

export interface Position {
  row: number;
  col: number;
}

export type BoardState = (Piece | null)[][];

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export enum MoveFlag {
  None = 'none',
  EnPassant = 'enPassant',
  CastleKingside = 'castleKingside',
  CastleQueenside = 'castleQueenside',
  Promotion = 'promotion',
  DoublePawnPush = 'doublePawnPush'
}

export interface Move {
  from: Position;
  to: Position;
  promotion?: PieceType;
  captured?: Piece | null;
  flag: MoveFlag;
}

export enum GameStatus {
  Active = 'active',
  Check = 'check',
  Checkmate = 'checkmate',
  Stalemate = 'stalemate'
}

export function isValidSquare(row: number, col: number): boolean {
  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('row and col must be numbers');
  }
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

export function posToAlgebraic(pos: Position): string {
  if (!pos || typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('pos must be a valid Position object');
  }
  if (!isValidSquare(pos.row, pos.col)) {
    throw new Error(`Position (${pos.row}, ${pos.col}) is not a valid square`);
  }
  const file = String.fromCharCode('a'.charCodeAt(0) + pos.col);
  // row 0 = rank 8 (Black's back rank), row 7 = rank 1 (White's back rank)
  const rank = 8 - pos.row;
  return `${file}${rank}`;
}

export function algebraicToPos(algebraic: string): Position {
  if (typeof algebraic !== 'string') {
    throw new TypeError('algebraic must be a string');
  }
  if (!/^[a-h][1-8]$/.test(algebraic)) {
    throw new Error(`Invalid algebraic notation: "${algebraic}"`);
  }
  const col = algebraic.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = parseInt(algebraic[1], 10);
  // rank 8 = row 0, rank 1 = row 7
  const row = 8 - rank;
  return { row, col };
}

export function getInitialBoard(): BoardState {
  // Black occupies rows 0-1, White occupies rows 6-7
  const board: BoardState = Array.from({ length: 8 }, () =>
    Array(8).fill(null)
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

  // Black back rank: row 0
  for (let col = 0; col < 8; col++) {
    board[0][col] = { color: Color.Black, type: backRankOrder[col] };
  }

  // Black pawns: row 1
  for (let col = 0; col < 8; col++) {
    board[1][col] = { color: Color.Black, type: PieceType.Pawn };
  }

  // White pawns: row 6
  for (let col = 0; col < 8; col++) {
    board[6][col] = { color: Color.White, type: PieceType.Pawn };
  }

  // White back rank: row 7
  for (let col = 0; col < 8; col++) {
    board[7][col] = { color: Color.White, type: backRankOrder[col] };
  }

  return board;
}