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
  gameOver: boolean;
  winner: Color | null;
  inCheck: Color | null;
}

export function createInitialBoard(): (Piece | null)[][] {
  const board: (Piece | null)[][] = Array.from({ length: 10 }, () =>
    Array.from({ length: 9 }, () => null)
  );

  // Black back rank (row 0)
  board[0][0] = { color: 'black', type: 'chariot' };
  board[0][8] = { color: 'black', type: 'chariot' };
  board[0][1] = { color: 'black', type: 'horse' };
  board[0][7] = { color: 'black', type: 'horse' };
  board[0][2] = { color: 'black', type: 'elephant' };
  board[0][6] = { color: 'black', type: 'elephant' };
  board[0][3] = { color: 'black', type: 'advisor' };
  board[0][5] = { color: 'black', type: 'advisor' };
  board[0][4] = { color: 'black', type: 'general' };

  // Black cannons (row 2)
  board[2][1] = { color: 'black', type: 'cannon' };
  board[2][7] = { color: 'black', type: 'cannon' };

  // Black soldiers (row 3)
  board[3][0] = { color: 'black', type: 'soldier' };
  board[3][2] = { color: 'black', type: 'soldier' };
  board[3][4] = { color: 'black', type: 'soldier' };
  board[3][6] = { color: 'black', type: 'soldier' };
  board[3][8] = { color: 'black', type: 'soldier' };

  // Red back rank (row 9)
  board[9][0] = { color: 'red', type: 'chariot' };
  board[9][8] = { color: 'red', type: 'chariot' };
  board[9][1] = { color: 'red', type: 'horse' };
  board[9][7] = { color: 'red', type: 'horse' };
  board[9][2] = { color: 'red', type: 'elephant' };
  board[9][6] = { color: 'red', type: 'elephant' };
  board[9][3] = { color: 'red', type: 'advisor' };
  board[9][5] = { color: 'red', type: 'advisor' };
  board[9][4] = { color: 'red', type: 'general' };

  // Red cannons (row 7)
  board[7][1] = { color: 'red', type: 'cannon' };
  board[7][7] = { color: 'red', type: 'cannon' };

  // Red soldiers (row 6)
  board[6][0] = { color: 'red', type: 'soldier' };
  board[6][2] = { color: 'red', type: 'soldier' };
  board[6][4] = { color: 'red', type: 'soldier' };
  board[6][6] = { color: 'red', type: 'soldier' };
  board[6][8] = { color: 'red', type: 'soldier' };

  return board;
}

export function createInitialState(): BoardState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    gameOver: false,
    winner: null,
    inCheck: null,
  };
}

export function cloneBoard(board: (Piece | null)[][]): (Piece | null)[][] {
  if (!Array.isArray(board)) {
    throw new Error('Invalid board');
  }

  return board.map((row) => {
    if (!Array.isArray(row)) {
      throw new Error('Invalid board');
    }
    return row.slice();
  });
}