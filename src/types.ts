// bloom-deps:

export type Color = 'red' | 'black';

export interface Position {
  row: number;
  col: number;
}

export type PieceType =
  | 'General'
  | 'Advisor'
  | 'Elephant'
  | 'Horse'
  | 'Chariot'
  | 'Cannon'
  | 'Soldier';

export interface Piece {
  type: PieceType;
  color: Color;
}

export type Board = (Piece | null)[][];

export interface Move {
  from: Position;
  to: Position;
}

export interface GameState {
  board: Board;
  activeColor: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  generalInCheckPos: Position | null;
}

export const BOARD_ROWS: 10 = 10;
export const BOARD_COLS: 9 = 9;

export const RED_PALACE = {
  rowMin: 7,
  rowMax: 9,
  colMin: 3,
  colMax: 5,
};

export const BLACK_PALACE = {
  rowMin: 0,
  rowMax: 2,
  colMin: 3,
  colMax: 5,
};

export const RIVER = {
  redSideRowMin: 5,
  redSideRowMax: 9,
  blackSideRowMin: 0,
  blackSideRowMax: 4,
};

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: BOARD_ROWS }, () =>
    Array(BOARD_COLS).fill(null)
  );

  // Row 0: Black back rank
  const backRankTypes: PieceType[] = [
    'Chariot',
    'Horse',
    'Elephant',
    'Advisor',
    'General',
    'Advisor',
    'Elephant',
    'Horse',
    'Chariot',
  ];

  for (let c = 0; c < BOARD_COLS; c++) {
    board[0][c] = { type: backRankTypes[c], color: 'black' };
  }

  // Row 2: Black Cannons at cols 1 and 7
  board[2][1] = { type: 'Cannon', color: 'black' };
  board[2][7] = { type: 'Cannon', color: 'black' };

  // Row 3: Black Soldiers at cols 0, 2, 4, 6, 8
  board[3][0] = { type: 'Soldier', color: 'black' };
  board[3][2] = { type: 'Soldier', color: 'black' };
  board[3][4] = { type: 'Soldier', color: 'black' };
  board[3][6] = { type: 'Soldier', color: 'black' };
  board[3][8] = { type: 'Soldier', color: 'black' };

  // Row 6: Red Soldiers at cols 0, 2, 4, 6, 8
  board[6][0] = { type: 'Soldier', color: 'red' };
  board[6][2] = { type: 'Soldier', color: 'red' };
  board[6][4] = { type: 'Soldier', color: 'red' };
  board[6][6] = { type: 'Soldier', color: 'red' };
  board[6][8] = { type: 'Soldier', color: 'red' };

  // Row 7: Red Cannons at cols 1 and 7
  board[7][1] = { type: 'Cannon', color: 'red' };
  board[7][7] = { type: 'Cannon', color: 'red' };

  // Row 9: Red back rank
  for (let c = 0; c < BOARD_COLS; c++) {
    board[9][c] = { type: backRankTypes[c], color: 'red' };
  }

  return board;
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    generalInCheckPos: null,
  };
}

export function findGeneral(board: Board, color: Color): Position {
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.type === 'General' && piece.color === color) {
        return { row: r, col: c };
      }
    }
  }
  throw new Error('General not found');
}