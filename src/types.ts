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
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  activeColor: Color;
  moveHistory: string[];
  positionCounts: Map<string, number>;
  status: 'playing' | 'red_wins' | 'black_wins' | 'draw';
}

const makeRow = (pieces: (Piece | null)[]): (Piece | null)[] => pieces;

const r = (type: PieceType): Piece => ({ type, color: 'red' });
const b = (type: PieceType): Piece => ({ type, color: 'black' });

export const INITIAL_BOARD: Board = [
  // row 0: Red's back rank
  makeRow([
    r('chariot'), r('horse'), r('elephant'), r('advisor'), r('general'),
    r('advisor'), r('elephant'), r('horse'), r('chariot'),
  ]),
  // row 1: empty
  makeRow([null, null, null, null, null, null, null, null, null]),
  // row 2: Red cannons at cols 1 and 7
  makeRow([null, r('cannon'), null, null, null, null, null, r('cannon'), null]),
  // row 3: Red soldiers at cols 0, 2, 4, 6, 8
  makeRow([r('soldier'), null, r('soldier'), null, r('soldier'), null, r('soldier'), null, r('soldier')]),
  // row 4: empty
  makeRow([null, null, null, null, null, null, null, null, null]),
  // row 5: empty
  makeRow([null, null, null, null, null, null, null, null, null]),
  // row 6: Black soldiers at cols 0, 2, 4, 6, 8
  makeRow([b('soldier'), null, b('soldier'), null, b('soldier'), null, b('soldier'), null, b('soldier')]),
  // row 7: Black cannons at cols 1 and 7
  makeRow([null, b('cannon'), null, null, null, null, null, b('cannon'), null]),
  // row 8: empty
  makeRow([null, null, null, null, null, null, null, null, null]),
  // row 9: Black's back rank
  makeRow([
    b('chariot'), b('horse'), b('elephant'), b('advisor'), b('general'),
    b('advisor'), b('elephant'), b('horse'), b('chariot'),
  ]),
];