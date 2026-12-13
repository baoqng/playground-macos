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

export interface MoveRecord {
  from: Position;
  to: Position;
  piece: Piece;
  captured: Piece | null;
}

export type GameStatus = 'playing' | 'red_wins' | 'black_wins' | 'draw';

export interface GameState {
  board: (Piece | null)[][];
  activeColor: Color;
  moveHistory: MoveRecord[];
  status: GameStatus;
  selectedPos: Position | null;
  validMoves: Move[];
}

export const PIECE_CHARS: { red: Record<PieceType, string>; black: Record<PieceType, string> } = {
  red: {
    general: '帥',
    advisor: '仕',
    elephant: '相',
    horse: '傌',
    chariot: '俥',
    cannon: '炮',
    soldier: '兵',
  },
  black: {
    general: '將',
    advisor: '士',
    elephant: '象',
    horse: '馬',
    chariot: '車',
    cannon: '砲',
    soldier: '卒',
  },
};

const B = (type: PieceType): Piece => ({ color: 'black', type });
const R = (type: PieceType): Piece => ({ color: 'red', type });

export const INITIAL_BOARD: (Piece | null)[][] = [
  // Row 0: black back rank
  [
    B('chariot'), B('horse'), B('elephant'), B('advisor'), B('general'),
    B('advisor'), B('elephant'), B('horse'), B('chariot'),
  ],
  // Row 1: all null
  [null, null, null, null, null, null, null, null, null],
  // Row 2: black cannons at col 1 and col 7
  [null, B('cannon'), null, null, null, null, null, B('cannon'), null],
  // Row 3: black soldiers at cols 0,2,4,6,8
  [B('soldier'), null, B('soldier'), null, B('soldier'), null, B('soldier'), null, B('soldier')],
  // Row 4: all null (river)
  [null, null, null, null, null, null, null, null, null],
  // Row 5: all null (river)
  [null, null, null, null, null, null, null, null, null],
  // Row 6: red soldiers at cols 0,2,4,6,8
  [R('soldier'), null, R('soldier'), null, R('soldier'), null, R('soldier'), null, R('soldier')],
  // Row 7: red cannons at col 1 and col 7
  [null, R('cannon'), null, null, null, null, null, R('cannon'), null],
  // Row 8: all null
  [null, null, null, null, null, null, null, null, null],
  // Row 9: red back rank
  [
    R('chariot'), R('horse'), R('elephant'), R('advisor'), R('general'),
    R('advisor'), R('elephant'), R('horse'), R('chariot'),
  ],
];