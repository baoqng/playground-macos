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
  gameOver: boolean;
  gameOverMessage: string;
  inCheck: Color | null;
}

export function createInitialBoard(): (Piece | null)[][] {
  const board: (Piece | null)[][] = Array.from({ length: 10 }, () =>
    Array.from({ length: 9 }, () => null)
  );

  // Black back rank (row 0)
  board[0][0] = { color: 'black', type: 'chariot' };
  board[0][1] = { color: 'black', type: 'horse' };
  board[0][2] = { color: 'black', type: 'elephant' };
  board[0][3] = { color: 'black', type: 'advisor' };
  board[0][4] = { color: 'black', type: 'general' };
  board[0][5] = { color: 'black', type: 'advisor' };
  board[0][6] = { color: 'black', type: 'elephant' };
  board[0][7] = { color: 'black', type: 'horse' };
  board[0][8] = { color: 'black', type: 'chariot' };

  // Black cannons (row 1 per behavioral contract: board[1][1] and board[1][7])
  board[1][1] = { color: 'black', type: 'cannon' };
  board[1][7] = { color: 'black', type: 'cannon' };

  // Black soldiers (row 2 per behavioral contract: board[2][0,2,4,6,8])
  board[2][0] = { color: 'black', type: 'soldier' };
  board[2][2] = { color: 'black', type: 'soldier' };
  board[2][4] = { color: 'black', type: 'soldier' };
  board[2][6] = { color: 'black', type: 'soldier' };
  board[2][8] = { color: 'black', type: 'soldier' };

  // Red soldiers (row 6 per behavioral contract: board[6][0,2,4,6,8])
  board[6][0] = { color: 'red', type: 'soldier' };
  board[6][2] = { color: 'red', type: 'soldier' };
  board[6][4] = { color: 'red', type: 'soldier' };
  board[6][6] = { color: 'red', type: 'soldier' };
  board[6][8] = { color: 'red', type: 'soldier' };

  // Red cannons (row 7 per behavioral contract: board[7][1] and board[7][7])
  board[7][1] = { color: 'red', type: 'cannon' };
  board[7][7] = { color: 'red', type: 'cannon' };

  // Red back rank (row 9)
  board[9][0] = { color: 'red', type: 'chariot' };
  board[9][1] = { color: 'red', type: 'horse' };
  board[9][2] = { color: 'red', type: 'elephant' };
  board[9][3] = { color: 'red', type: 'advisor' };
  board[9][4] = { color: 'red', type: 'general' };
  board[9][5] = { color: 'red', type: 'advisor' };
  board[9][6] = { color: 'red', type: 'elephant' };
  board[9][7] = { color: 'red', type: 'horse' };
  board[9][8] = { color: 'red', type: 'chariot' };

  return board;
}

export function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    gameOver: false,
    gameOverMessage: '',
    inCheck: null,
  };
}