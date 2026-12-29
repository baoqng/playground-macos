// bloom-deps:

export type Color = 'red' | 'black';
export type PieceType = 'general' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'soldier';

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
  captured?: Piece | null;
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
    // Row 0: Black back rank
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
    // Row 2: black cannons at cols 1 and 7
    [_, b('cannon', 'black'), _, _, _, _, _, b('cannon', 'black'), _],
    // Row 3: black soldiers at cols 0, 2, 4, 6, 8
    [b('soldier', 'black'), _, b('soldier', 'black'), _, b('soldier', 'black'), _, b('soldier', 'black'), _, b('soldier', 'black')],
    // Row 4: all null
    [_, _, _, _, _, _, _, _, _],
    // Row 5: all null
    [_, _, _, _, _, _, _, _, _],
    // Row 6: red soldiers at cols 0, 2, 4, 6, 8
    [b('soldier', 'red'), _, b('soldier', 'red'), _, b('soldier', 'red'), _, b('soldier', 'red'), _, b('soldier', 'red')],
    // Row 7: red cannons at cols 1 and 7
    [_, b('cannon', 'red'), _, _, _, _, _, b('cannon', 'red'), _],
    // Row 8: all null
    [_, _, _, _, _, _, _, _, _],
    // Row 9: Red back rank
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

export function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    winner: null,
  };
}