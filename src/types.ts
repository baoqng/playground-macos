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
  captured?: Piece;
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  activeColor: Color;
  gameOver: boolean;
  result: 'red_wins' | 'black_wins' | 'stalemate' | null;
  inCheck: Color | null;
}

export function createInitialBoard(): Board {
  const empty = (): (Piece | null)[] => Array(9).fill(null);

  const board: Board = Array.from({ length: 10 }, () => empty());

  const b = (type: PieceType): Piece => ({ type, color: 'black' });
  const r = (type: PieceType): Piece => ({ type, color: 'red' });

  // Row 0: Black back rank
  board[0][0] = b('chariot');
  board[0][1] = b('horse');
  board[0][2] = b('elephant');
  board[0][3] = b('advisor');
  board[0][4] = b('general');
  board[0][5] = b('advisor');
  board[0][6] = b('elephant');
  board[0][7] = b('horse');
  board[0][8] = b('chariot');

  // Row 1: empty (already null)

  // Row 2: Black cannons
  board[2][1] = b('cannon');
  board[2][7] = b('cannon');

  // Row 3: Black soldiers
  board[3][0] = b('soldier');
  board[3][2] = b('soldier');
  board[3][4] = b('soldier');
  board[3][6] = b('soldier');
  board[3][8] = b('soldier');

  // Rows 4, 5: empty (already null)

  // Row 6: Red soldiers
  board[6][0] = r('soldier');
  board[6][2] = r('soldier');
  board[6][4] = r('soldier');
  board[6][6] = r('soldier');
  board[6][8] = r('soldier');

  // Row 7: Red cannons
  board[7][1] = r('cannon');
  board[7][7] = r('cannon');

  // Row 8: empty (already null)

  // Row 9: Red back rank
  board[9][0] = r('chariot');
  board[9][1] = r('horse');
  board[9][2] = r('elephant');
  board[9][3] = r('advisor');
  board[9][4] = r('general');
  board[9][5] = r('advisor');
  board[9][6] = r('elephant');
  board[9][7] = r('horse');
  board[9][8] = r('chariot');

  return board;
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    gameOver: false,
    result: null,
    inCheck: null,
  };
}