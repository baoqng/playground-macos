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

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  activeColor: Color;
  gameOver: boolean;
  winner: Color | null;
  inCheck: Color | null;
}

const b = (type: PieceType): Piece => ({ color: 'black', type });
const r = (type: PieceType): Piece => ({ color: 'red', type });

export const INITIAL_BOARD: Board = [
  // Row 0: black back rank
  [b('chariot'), b('horse'), b('elephant'), b('advisor'), b('general'), b('advisor'), b('elephant'), b('horse'), b('chariot')],
  // Row 1: empty
  [null, null, null, null, null, null, null, null, null],
  // Row 2: black cannons
  [null, b('cannon'), null, null, null, null, null, b('cannon'), null],
  // Row 3: black soldiers
  [b('soldier'), null, b('soldier'), null, b('soldier'), null, b('soldier'), null, b('soldier')],
  // Row 4: empty
  [null, null, null, null, null, null, null, null, null],
  // Row 5: empty
  [null, null, null, null, null, null, null, null, null],
  // Row 6: red soldiers
  [r('soldier'), null, r('soldier'), null, r('soldier'), null, r('soldier'), null, r('soldier')],
  // Row 7: red cannons
  [null, r('cannon'), null, null, null, null, null, r('cannon'), null],
  // Row 8: empty
  [null, null, null, null, null, null, null, null, null],
  // Row 9: red back rank
  [r('chariot'), r('horse'), r('elephant'), r('advisor'), r('general'), r('advisor'), r('elephant'), r('horse'), r('chariot')],
];

export function cloneBoard(board: Board): Board {
  return board.map(row =>
    row.map(cell =>
      cell === null ? null : { color: cell.color, type: cell.type }
    )
  );
}

export function createInitialState(): GameState {
  return {
    board: cloneBoard(INITIAL_BOARD),
    activeColor: 'red',
    gameOver: false,
    winner: null,
    inCheck: null,
  };
}

export function findGeneral(board: Board, color: Color): Position | null {
  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'general' && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}