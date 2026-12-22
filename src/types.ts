// bloom-deps:

export type PieceColor = 'red' | 'black';

export type PieceType = 'general' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'soldier';

export interface Piece {
  color: PieceColor;
  type: PieceType;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  activeColor: PieceColor;
  isCheck: boolean;
  checkedGeneralPos: Position | null;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: PieceColor | null;
}