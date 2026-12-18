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
}

export interface BoardState {
  board: (Piece | null)[][];
  activeColor: Color;
  gameOver: boolean;
  gameResult: string | null;
  redInCheck: boolean;
  blackInCheck: boolean;
}

const b = (type: PieceType): Piece => ({ color: 'black', type });
const r = (type: PieceType): Piece => ({ color: 'red', type });

export const INITIAL_BOARD: (Piece | null)[][] = [
  // Row 0: Black back rank
  [
    b('chariot'), b('horse'), b('elephant'), b('advisor'), b('general'),
    b('advisor'), b('elephant'), b('horse'), b('chariot'),
  ],
  // Row 1: all null
  [null, null, null, null, null, null, null, null, null],
  // Row 2: Black cannons at cols 1 and 7
  [null, b('cannon'), null, null, null, null, null, b('cannon'), null],
  // Row 3: Black soldiers at cols 0, 2, 4, 6, 8
  [b('soldier'), null, b('soldier'), null, b('soldier'), null, b('soldier'), null, b('soldier')],
  // Row 4: all null
  [null, null, null, null, null, null, null, null, null],
  // Row 5: all null
  [null, null, null, null, null, null, null, null, null],
  // Row 6: Red soldiers at cols 0, 2, 4, 6, 8
  [r('soldier'), null, r('soldier'), null, r('soldier'), null, r('soldier'), null, r('soldier')],
  // Row 7: Red cannons at cols 1 and 7
  [null, r('cannon'), null, null, null, null, null, r('cannon'), null],
  // Row 8: all null
  [null, null, null, null, null, null, null, null, null],
  // Row 9: Red back rank
  [
    r('chariot'), r('horse'), r('elephant'), r('advisor'), r('general'),
    r('advisor'), r('elephant'), r('horse'), r('chariot'),
  ],
];

export function createInitialState(): BoardState {
  const board: (Piece | null)[][] = INITIAL_BOARD.map(row =>
    row.map(cell => (cell === null ? null : { color: cell.color, type: cell.type }))
  );

  return {
    board,
    activeColor: 'red',
    gameOver: false,
    gameResult: null,
    redInCheck: false,
    blackInCheck: false,
  };
}