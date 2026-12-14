// bloom-deps:

export enum Color {
  RED = 'red',
  BLACK = 'black'
}

export enum PieceType {
  GENERAL = 'general',
  ADVISOR = 'advisor',
  ELEPHANT = 'elephant',
  HORSE = 'horse',
  CHARIOT = 'chariot',
  CANNON = 'cannon',
  SOLDIER = 'soldier'
}

export enum GameStatus {
  PLAYING = 'playing',
  RED_WIN = 'red_win',
  BLACK_WIN = 'black_win',
  DRAW = 'draw'
}

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export type Cell = Piece | null;

export type Board = Cell[][];

export interface Move {
  from: Position;
  to: Position;
  captured?: Piece | null;
}

export interface GameState {
  board: Board;
  currentTurn: Color;
  moveHistory: Move[];
  capturedPieces: Piece[];
  status: GameStatus;
  selectedPosition: Position | null;
  validMoves: Position[];
  positionHistory: string[];
}

const RED_PIECE_CHARS: Record<PieceType, string> = {
  [PieceType.GENERAL]: '帥',
  [PieceType.ADVISOR]: '仕',
  [PieceType.ELEPHANT]: '相',
  [PieceType.HORSE]: '傌',
  [PieceType.CHARIOT]: '俥',
  [PieceType.CANNON]: '炮',
  [PieceType.SOLDIER]: '兵',
};

const BLACK_PIECE_CHARS: Record<PieceType, string> = {
  [PieceType.GENERAL]: '將',
  [PieceType.ADVISOR]: '士',
  [PieceType.ELEPHANT]: '象',
  [PieceType.HORSE]: '馬',
  [PieceType.CHARIOT]: '車',
  [PieceType.CANNON]: '砲',
  [PieceType.SOLDIER]: '卒',
};

export function getPieceChar(piece: Piece): string {
  if (piece.color === Color.RED) {
    return RED_PIECE_CHARS[piece.type];
  }
  return BLACK_PIECE_CHARS[piece.type];
}