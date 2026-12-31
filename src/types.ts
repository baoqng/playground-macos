// bloom-deps:

export type Color = 'red' | 'black';
export type PieceType = 'general' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'soldier';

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
}

export interface BoardState {
  board: (Piece | null)[][];
  activeColor: Color;
  isCheck: boolean;
  isGameOver: boolean;
  gameOverMessage: string;
}

export function createInitialBoard(): BoardState {
  const b = (color: Color, type: PieceType): Piece => ({ color, type });

  const board: (Piece | null)[][] = [
    // Row 0: Black's back rank
    [
      b('black', 'chariot'),
      b('black', 'horse'),
      b('black', 'elephant'),
      b('black', 'advisor'),
      b('black', 'general'),
      b('black', 'advisor'),
      b('black', 'elephant'),
      b('black', 'horse'),
      b('black', 'chariot'),
    ],
    // Row 1: all null
    [null, null, null, null, null, null, null, null, null],
    // Row 2: black cannons at cols 1 and 7
    [null, b('black', 'cannon'), null, null, null, null, null, b('black', 'cannon'), null],
    // Row 3: black soldiers at cols 0, 2, 4, 6, 8
    [b('black', 'soldier'), null, b('black', 'soldier'), null, b('black', 'soldier'), null, b('black', 'soldier'), null, b('black', 'soldier')],
    // Row 4: all null
    [null, null, null, null, null, null, null, null, null],
    // Row 5: all null
    [null, null, null, null, null, null, null, null, null],
    // Row 6: red soldiers at cols 0, 2, 4, 6, 8
    [b('red', 'soldier'), null, b('red', 'soldier'), null, b('red', 'soldier'), null, b('red', 'soldier'), null, b('red', 'soldier')],
    // Row 7: red cannons at cols 1 and 7
    [null, b('red', 'cannon'), null, null, null, null, null, b('red', 'cannon'), null],
    // Row 8: all null
    [null, null, null, null, null, null, null, null, null],
    // Row 9: Red's back rank
    [
      b('red', 'chariot'),
      b('red', 'horse'),
      b('red', 'elephant'),
      b('red', 'advisor'),
      b('red', 'general'),
      b('red', 'advisor'),
      b('red', 'elephant'),
      b('red', 'horse'),
      b('red', 'chariot'),
    ],
  ];

  return {
    board,
    activeColor: 'red',
    isCheck: false,
    isGameOver: false,
    gameOverMessage: '',
  };
}