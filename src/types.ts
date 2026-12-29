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
  generalPositions: { red: Position; black: Position };
}

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 10 }, () =>
    Array.from({ length: 9 }, () => null)
  );

  const b = (type: PieceType): Piece => ({ color: 'black', type });
  const r = (type: PieceType): Piece => ({ color: 'red', type });

  // Row 0: Black's back rank
  board[0][0] = b('chariot');
  board[0][1] = b('horse');
  board[0][2] = b('elephant');
  board[0][3] = b('advisor');
  board[0][4] = b('general');
  board[0][5] = b('advisor');
  board[0][6] = b('elephant');
  board[0][7] = b('horse');
  board[0][8] = b('chariot');

  // Row 2: Black cannons
  board[2][1] = b('cannon');
  board[2][7] = b('cannon');

  // Row 3: Black soldiers
  board[3][0] = b('soldier');
  board[3][2] = b('soldier');
  board[3][4] = b('soldier');
  board[3][6] = b('soldier');
  board[3][8] = b('soldier');

  // Row 6: Red soldiers
  board[6][0] = r('soldier');
  board[6][2] = r('soldier');
  board[6][4] = r('soldier');
  board[6][6] = r('soldier');
  board[6][8] = r('soldier');

  // Row 7: Red cannons
  board[7][1] = r('cannon');
  board[7][7] = r('cannon');

  // Row 9: Red's back rank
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
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    generalPositions: {
      red: { row: 9, col: 4 },
      black: { row: 0, col: 4 },
    },
  };
}