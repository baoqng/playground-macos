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

export interface Piece {
  color: Color;
  type: PieceType;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  captured?: Piece;
}

export type BoardState = (Piece | null)[][];

export type GameStatus = 'playing' | 'red_wins' | 'black_wins' | 'draw';

export interface MoveHistoryEntry {
  move: Move;
  boardSnapshot: string;
  turnAfterMove: Color;
}

export interface GameState {
  board: BoardState;
  currentTurn: Color;
  selectedPosition: Position | null;
  validMoves: Move[];
  moveHistory: MoveHistoryEntry[];
  capturedByRed: Piece[];
  capturedByBlack: Piece[];
  status: GameStatus;
}