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

export interface GameState {
  board: (Piece | null)[][];
  activeColor: Color;
  selectedPos: Position | null;
  legalMoves: Move[];
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
}

export const ROWS = 10 as const;
export const COLS = 9 as const;

export const BLACK_PALACE = { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 } as const;
export const RED_PALACE = { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 } as const;

export function createInitialBoard(): (Piece | null)[][] {
  const b = (color: Color, type: PieceType): Piece => ({ color, type });

  const board: (Piece | null)[][] = [
    // Row 0: Black back rank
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
    // Row 1: empty
    [null, null, null, null, null, null, null, null, null],
    // Row 2: Black cannons
    [null, b('black', 'cannon'), null, null, null, null, null, b('black', 'cannon'), null],
    // Row 3: Black soldiers
    [b('black', 'soldier'), null, b('black', 'soldier'), null, b('black', 'soldier'), null, b('black', 'soldier'), null, b('black', 'soldier')],
    // Row 4: empty
    [null, null, null, null, null, null, null, null, null],
    // Row 5: empty
    [null, null, null, null, null, null, null, null, null],
    // Row 6: Red soldiers
    [b('red', 'soldier'), null, b('red', 'soldier'), null, b('red', 'soldier'), null, b('red', 'soldier'), null, b('red', 'soldier')],
    // Row 7: Red cannons
    [null, b('red', 'cannon'), null, null, null, null, null, b('red', 'cannon'), null],
    // Row 8: empty
    [null, null, null, null, null, null, null, null, null],
    // Row 9: Red back rank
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

  return board;
}