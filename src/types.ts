// bloom-deps:

export type Color = 'red' | 'black';

export type PieceType = 'general' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'soldier';

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface Move {
  from: Position;
  to: Position;
  captured?: Piece;
}

export type GameStatus = 'playing' | 'red_wins' | 'black_wins' | 'draw';

export type BoardState = (Piece | null)[][];

export interface GameState {
  board: BoardState;
  activeColor: Color;
  moveHistory: Move[];
  status: GameStatus;
  capturedPieces: Piece[];
  selectedPosition: Position | null;
  validMoves: Position[];
}

export const PIECE_CHARS: Record<string, string> = {
  'red_general': '帥',
  'red_advisor': '仕',
  'red_elephant': '相',
  'red_horse': '傌',
  'red_chariot': '俥',
  'red_cannon': '炮',
  'red_soldier': '兵',
  'black_general': '將',
  'black_advisor': '士',
  'black_elephant': '象',
  'black_horse': '馬',
  'black_chariot': '車',
  'black_cannon': '砲',
  'black_soldier': '卒',
};

export const INITIAL_BOARD_SETUP: { piece: Piece; pos: Position }[] = [
  // Red back rank (row 10)
  { piece: { type: 'chariot', color: 'red' }, pos: { row: 10, col: 1 } },
  { piece: { type: 'horse', color: 'red' }, pos: { row: 10, col: 2 } },
  { piece: { type: 'elephant', color: 'red' }, pos: { row: 10, col: 3 } },
  { piece: { type: 'advisor', color: 'red' }, pos: { row: 10, col: 4 } },
  { piece: { type: 'general', color: 'red' }, pos: { row: 10, col: 5 } },
  { piece: { type: 'advisor', color: 'red' }, pos: { row: 10, col: 6 } },
  { piece: { type: 'elephant', color: 'red' }, pos: { row: 10, col: 7 } },
  { piece: { type: 'horse', color: 'red' }, pos: { row: 10, col: 8 } },
  { piece: { type: 'chariot', color: 'red' }, pos: { row: 10, col: 9 } },
  // Red cannons (row 8)
  { piece: { type: 'cannon', color: 'red' }, pos: { row: 8, col: 2 } },
  { piece: { type: 'cannon', color: 'red' }, pos: { row: 8, col: 8 } },
  // Red soldiers (row 7)
  { piece: { type: 'soldier', color: 'red' }, pos: { row: 7, col: 1 } },
  { piece: { type: 'soldier', color: 'red' }, pos: { row: 7, col: 3 } },
  { piece: { type: 'soldier', color: 'red' }, pos: { row: 7, col: 5 } },
  { piece: { type: 'soldier', color: 'red' }, pos: { row: 7, col: 7 } },
  { piece: { type: 'soldier', color: 'red' }, pos: { row: 7, col: 9 } },
  // Black back rank (row 1)
  { piece: { type: 'chariot', color: 'black' }, pos: { row: 1, col: 1 } },
  { piece: { type: 'horse', color: 'black' }, pos: { row: 1, col: 2 } },
  { piece: { type: 'elephant', color: 'black' }, pos: { row: 1, col: 3 } },
  { piece: { type: 'advisor', color: 'black' }, pos: { row: 1, col: 4 } },
  { piece: { type: 'general', color: 'black' }, pos: { row: 1, col: 5 } },
  { piece: { type: 'advisor', color: 'black' }, pos: { row: 1, col: 6 } },
  { piece: { type: 'elephant', color: 'black' }, pos: { row: 1, col: 7 } },
  { piece: { type: 'horse', color: 'black' }, pos: { row: 1, col: 8 } },
  { piece: { type: 'chariot', color: 'black' }, pos: { row: 1, col: 9 } },
  // Black cannons (row 3)
  { piece: { type: 'cannon', color: 'black' }, pos: { row: 3, col: 2 } },
  { piece: { type: 'cannon', color: 'black' }, pos: { row: 3, col: 8 } },
  // Black soldiers (row 4)
  { piece: { type: 'soldier', color: 'black' }, pos: { row: 4, col: 1 } },
  { piece: { type: 'soldier', color: 'black' }, pos: { row: 4, col: 3 } },
  { piece: { type: 'soldier', color: 'black' }, pos: { row: 4, col: 5 } },
  { piece: { type: 'soldier', color: 'black' }, pos: { row: 4, col: 7 } },
  { piece: { type: 'soldier', color: 'black' }, pos: { row: 4, col: 9 } },
];