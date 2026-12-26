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
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
}

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 10 }, () => Array(9).fill(null));

  const p = (color: Color, type: PieceType): Piece => ({ color, type });

  // Black back rank at row 0
  board[0][0] = p('black', 'chariot');
  board[0][1] = p('black', 'horse');
  board[0][2] = p('black', 'elephant');
  board[0][3] = p('black', 'advisor');
  board[0][4] = p('black', 'general');
  board[0][5] = p('black', 'advisor');
  board[0][6] = p('black', 'elephant');
  board[0][7] = p('black', 'horse');
  board[0][8] = p('black', 'chariot');

  // Black cannons at row 2
  board[2][1] = p('black', 'cannon');
  board[2][7] = p('black', 'cannon');

  // Black soldiers at row 3
  board[3][0] = p('black', 'soldier');
  board[3][2] = p('black', 'soldier');
  board[3][4] = p('black', 'soldier');
  board[3][6] = p('black', 'soldier');
  board[3][8] = p('black', 'soldier');

  // Red soldiers at row 6
  board[6][0] = p('red', 'soldier');
  board[6][2] = p('red', 'soldier');
  board[6][4] = p('red', 'soldier');
  board[6][6] = p('red', 'soldier');
  board[6][8] = p('red', 'soldier');

  // Red cannons at row 7
  board[7][1] = p('red', 'cannon');
  board[7][7] = p('red', 'cannon');

  // Red back rank at row 9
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
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    winner: null,
  };
}