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
  isDraw: boolean;
  message: string;
}

export const ROWS = 10 as const;
export const COLS = 9 as const;

export const RED_PALACE: { rowMin: number; rowMax: number; colMin: number; colMax: number } = {
  rowMin: 7,
  rowMax: 9,
  colMin: 3,
  colMax: 5,
};

export const BLACK_PALACE: { rowMin: number; rowMax: number; colMin: number; colMax: number } = {
  rowMin: 0,
  rowMax: 2,
  colMin: 3,
  colMax: 5,
};

export const RED_SIDE_ROWS: { min: number; max: number } = { min: 5, max: 9 };
export const BLACK_SIDE_ROWS: { min: number; max: number } = { min: 0, max: 4 };

function p(color: Color, type: PieceType): Piece {
  return { color, type };
}

const emptyRow = (): (Piece | null)[] => Array(COLS).fill(null);

export const INITIAL_BOARD: Board = (() => {
  const board: Board = Array.from({ length: ROWS }, () => emptyRow());

  // Row 0: black back rank
  board[0][0] = p('black', 'chariot');
  board[0][1] = p('black', 'horse');
  board[0][2] = p('black', 'elephant');
  board[0][3] = p('black', 'advisor');
  board[0][4] = p('black', 'general');
  board[0][5] = p('black', 'advisor');
  board[0][6] = p('black', 'elephant');
  board[0][7] = p('black', 'horse');
  board[0][8] = p('black', 'chariot');

  // Row 1: empty (already null)

  // Row 2: black cannons at col 1 and col 7
  board[2][1] = p('black', 'cannon');
  board[2][7] = p('black', 'cannon');

  // Row 3: black soldiers at cols 0, 2, 4, 6, 8
  board[3][0] = p('black', 'soldier');
  board[3][2] = p('black', 'soldier');
  board[3][4] = p('black', 'soldier');
  board[3][6] = p('black', 'soldier');
  board[3][8] = p('black', 'soldier');

  // Rows 4, 5: empty (already null)

  // Row 6: red soldiers at cols 0, 2, 4, 6, 8
  board[6][0] = p('red', 'soldier');
  board[6][2] = p('red', 'soldier');
  board[6][4] = p('red', 'soldier');
  board[6][6] = p('red', 'soldier');
  board[6][8] = p('red', 'soldier');

  // Row 7: red cannons at col 1 and col 7
  board[7][1] = p('red', 'cannon');
  board[7][7] = p('red', 'cannon');

  // Row 8: empty (already null)

  // Row 9: red back rank
  board[9][0] = p('red', 'chariot');
  board[9][1] = p('red', 'horse');
  board[9][2] = p('red', 'elephant');
  board[9][3] = p('red', 'advisor');
  board[9][4] = p('red', 'general');
  board[9][5] = p('red', 'advisor');
  board[9][6] = p('red', 'elephant');
  board[9][7] = p('red', 'horse');
  board[9][8] = p('red', 'chariot');

  return board;
})();

export function createInitialBoard(): Board {
  return INITIAL_BOARD.map(row =>
    row.map(cell => (cell === null ? null : { color: cell.color, type: cell.type }))
  );
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    gameOver: false,
    winner: null,
    isDraw: false,
    message: '',
  };
}