// bloom-deps:

export type Color = 'red' | 'black';

export type PieceType =
  | 'general'
  | 'advisor'
  | 'elephant'
  | 'horse'
  | 'chariot'
  | 'cannon'
  | 'soldier';

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
  label: string;
}

export interface Move {
  from: Position;
  to: Position;
  captured?: Piece | null;
}

export type BoardState = (Piece | null)[][];

export type Board = (Piece | null)[][];

export const RED_PIECES = { general: '帥', advisor: '仕', elephant: '相', horse: '傌', chariot: '俥', cannon: '炮', soldier: '兵' } as const;

export const BLACK_PIECES = { general: '將', advisor: '士', elephant: '象', horse: '馬', chariot: '車', cannon: '砲', soldier: '卒' } as const;

export function pieceChar(piece: Piece): string {
  if (piece.color === 'red') {
    return RED_PIECES[piece.type] || '?';
  }
  return BLACK_PIECES[piece.type] || '?';
}

export type GameStatus = 'playing' | 'red_wins' | 'black_wins';

export interface GameState {
  board: BoardState;
  activeColor: Color;
  moveHistory: Move[];
  capturedPieces: Piece[];
  status: GameStatus;
  positionHistory: string[];
}