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
  type: PieceType;
  color: Color;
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

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  activeColor: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
}

export function createInitialBoard(): Board {
  const b = (type: PieceType, color: Color): Piece => ({ type, color });
  const _ = null;

  const board: Board = [
    // Row 0: black back rank
    [
      b('chariot', 'black'),
      b('horse', 'black'),
      b('elephant', 'black'),
      b('advisor', 'black'),
      b('general', 'black'),
      b('advisor', 'black'),
      b('elephant', 'black'),
      b('horse', 'black'),
      b('chariot', 'black'),
    ],
    // Row 1: all null
    [_, _, _, _, _, _, _, _, _],
    // Row 2: black cannons at [2][1] and [2][7]
    [_, b('cannon', 'black'), _, _, _, _, _, b('cannon', 'black'), _],
    // Row 3: black soldiers at [3][0],[3][2],[3][4],[3][6],[3][8]
    [
      b('soldier', 'black'),
      _,
      b('soldier', 'black'),
      _,
      b('soldier', 'black'),
      _,
      b('soldier', 'black'),
      _,
      b('soldier', 'black'),
    ],
    // Row 4: all null
    [_, _, _, _, _, _, _, _, _],
    // Row 5: all null
    [_, _, _, _, _, _, _, _, _],
    // Row 6: red soldiers at [6][0],[6][2],[6][4],[6][6],[6][8]
    [
      b('soldier', 'red'),
      _,
      b('soldier', 'red'),
      _,
      b('soldier', 'red'),
      _,
      b('soldier', 'red'),
      _,
      b('soldier', 'red'),
    ],
    // Row 7: red cannons at [7][1] and [7][7]
    [_, b('cannon', 'red'), _, _, _, _, _, b('cannon', 'red'), _],
    // Row 8: all null
    [_, _, _, _, _, _, _, _, _],
    // Row 9: red back rank
    [
      b('chariot', 'red'),
      b('horse', 'red'),
      b('elephant', 'red'),
      b('advisor', 'red'),
      b('general', 'red'),
      b('advisor', 'red'),
      b('elephant', 'red'),
      b('horse', 'red'),
      b('chariot', 'red'),
    ],
  ];

  return board;
}