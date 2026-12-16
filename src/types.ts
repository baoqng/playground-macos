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
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
  gameOverMessage: string;
}

export function createInitialBoard(): Board {
  const empty = (): null[] => Array(9).fill(null);

  const redPiece = (type: PieceType): Piece => ({ type, color: 'red' });
  const blackPiece = (type: PieceType): Piece => ({ type, color: 'black' });

  const row0: (Piece | null)[] = [
    redPiece('chariot'),
    redPiece('horse'),
    redPiece('elephant'),
    redPiece('advisor'),
    redPiece('general'),
    redPiece('advisor'),
    redPiece('elephant'),
    redPiece('horse'),
    redPiece('chariot'),
  ];

  const row1: (Piece | null)[] = empty();

  const row2: (Piece | null)[] = empty();
  row2[1] = redPiece('cannon');
  row2[7] = redPiece('cannon');

  const row3: (Piece | null)[] = empty();
  row3[0] = redPiece('soldier');
  row3[2] = redPiece('soldier');
  row3[4] = redPiece('soldier');
  row3[6] = redPiece('soldier');
  row3[8] = redPiece('soldier');

  const row4: (Piece | null)[] = empty();

  const row5: (Piece | null)[] = empty();

  const row6: (Piece | null)[] = empty();
  row6[0] = blackPiece('soldier');
  row6[2] = blackPiece('soldier');
  row6[4] = blackPiece('soldier');
  row6[6] = blackPiece('soldier');
  row6[8] = blackPiece('soldier');

  const row7: (Piece | null)[] = empty();
  row7[1] = blackPiece('cannon');
  row7[7] = blackPiece('cannon');

  const row8: (Piece | null)[] = empty();

  const row9: (Piece | null)[] = [
    blackPiece('chariot'),
    blackPiece('horse'),
    blackPiece('elephant'),
    blackPiece('advisor'),
    blackPiece('general'),
    blackPiece('advisor'),
    blackPiece('elephant'),
    blackPiece('horse'),
    blackPiece('chariot'),
  ];

  return [row0, row1, row2, row3, row4, row5, row6, row7, row8, row9];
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
    gameOverMessage: '',
  };
}