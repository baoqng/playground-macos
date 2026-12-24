// bloom-deps:

export type Color = 'red' | 'black';

export type PieceType = 'general' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'soldier';

export interface Piece {
  color: Color;
  type: PieceType;
}

export type Board = (Piece | null)[][];

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
}

export type GameStatus = 'playing' | 'red_wins' | 'black_wins' | 'draw';

export interface GameState {
  board: Board;
  activeColor: Color;
  status: GameStatus;
  isInCheck: boolean;
}

export const ROWS = 10 as const;

export const COLS = 9 as const;