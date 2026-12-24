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
  gameResult: string | null;
  redInCheck: boolean;
  blackInCheck: boolean;
}

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 10 }, () => Array(9).fill(null));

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

  // Black cannons (row 2)
  board[2][1] = { color: 'black', type: 'cannon' };
  board[2][7] = { color: 'black', type: 'cannon' };

  // Black soldiers (row 3)
  board[3][0] = { color: 'black', type: 'soldier' };
  board[3][2] = { color: 'black', type: 'soldier' };
  board[3][4] = { color: 'black', type: 'soldier' };
  board[3][6] = { color: 'black', type: 'soldier' };
  board[3][8] = { color: 'black', type: 'soldier' };

  // Red soldiers (row 6)
  board[6][0] = { color: 'red', type: 'soldier' };
  board[6][2] = { color: 'red', type: 'soldier' };
  board[6][4] = { color: 'red', type: 'soldier' };
  board[6][6] = { color: 'red', type: 'soldier' };
  board[6][8] = { color: 'red', type: 'soldier' };

  // Red cannons (row 7)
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

export const RED_PALACE_POSITIONS: Position[] = (() => {
  const positions: Position[] = [];
  for (const row of [7, 8, 9]) {
    for (const col of [3, 4, 5]) {
      positions.push({ row, col });
    }
  }
  return positions;
})();

export const BLACK_PALACE_POSITIONS: Position[] = (() => {
  const positions: Position[] = [];
  for (const row of [0, 1, 2]) {
    for (const col of [3, 4, 5]) {
      positions.push({ row, col });
    }
  }
  return positions;
})();

export function isInPalace(pos: Position, color: Color): boolean {
  if (color === 'red') {
    return pos.row >= 7 && pos.row <= 9 && pos.col >= 3 && pos.col <= 5;
  } else {
    return pos.row >= 0 && pos.row <= 2 && pos.col >= 3 && pos.col <= 5;
  }
}

export function isOnBoard(pos: Position): boolean {
  return pos.row >= 0 && pos.row <= 9 && pos.col >= 0 && pos.col <= 8;
}

export function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => cell === null ? null : { ...cell }));
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    gameOver: false,
    gameResult: null,
    redInCheck: false,
    blackInCheck: false,
  };
}