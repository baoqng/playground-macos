// bloom-deps:

export type Color = 'red' | 'black';

export type PieceType = 'general' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'soldier';

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export type BoardCell = Piece | null;

export type Board = BoardCell[][];

export interface Move {
  from: Position;
  to: Position;
  captured?: Piece;
}

export type GameStatus = 'playing' | 'redWins' | 'blackWins' | 'draw';

export interface GameState {
  board: Board;
  activeColor: Color;
  status: GameStatus;
  isInCheck: boolean;
}

export const RED_PALACE = { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 } as const;

export const BLACK_PALACE = { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 } as const;

export const RED_RIVER_MIN = 5 as const;

export const RED_RIVER_MAX = 9 as const;

export const BLACK_RIVER_MIN = 0 as const;

export const BLACK_RIVER_MAX = 4 as const;