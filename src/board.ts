// bloom-deps:
import { Board, Color, Piece, PieceType, Position, Square } from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  const backRankOrder: PieceType[] = [
    'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook',
  ];

  // Black occupies rows 0-1
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: 'black', hasMoved: false };
  }
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'black', hasMoved: false };
  }

  // White occupies rows 6-7
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'white', hasMoved: false };
  }
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankOrder[col], color: 'white', hasMoved: false };
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a Board (Square[][])');
  }
  return board.map((row) =>
    row.map((square) =>
      square === null
        ? null
        : { type: square.type, color: square.color, hasMoved: square.hasMoved }
    )
  );
}

export function getPiece(board: Board, position: Position): Square {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a Board (Square[][])');
  }
  if (
    position === null ||
    position === undefined ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must have numeric row and col');
  }
  if (!isInBounds(position)) {
    throw new Error(`Position (${position.row}, ${position.col}) is out of bounds`);
  }
  return board[position.row][position.col];
}

export function setPiece(board: Board, position: Position, piece: Square): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a Board (Square[][])');
  }
  if (
    position === null ||
    position === undefined ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must have numeric row and col');
  }
  if (!isInBounds(position)) {
    throw new Error(`Position (${position.row}, ${position.col}) is out of bounds`);
  }
  if (piece !== null) {
    if (typeof piece.type !== 'string' || typeof piece.color !== 'string') {
      throw new TypeError('piece must be a valid Piece object or null');
    }
  }
  board[position.row][position.col] = piece;
}

export function isInBounds(position: Position): boolean {
  if (
    position === null ||
    position === undefined ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    return false;
  }
  return (
    position.row >= 0 &&
    position.row <= 7 &&
    position.col >= 0 &&
    position.col <= 7
  );
}

export function boardToFEN(board: Board, currentTurn: Color): string {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a Board (Square[][])');
  }
  if (currentTurn !== 'white' && currentTurn !== 'black') {
    throw new TypeError('currentTurn must be "white" or "black"');
  }

  const pieceToFENChar = (piece: Piece): string => {
    const map: Record<PieceType, string> = {
      king: 'k',
      queen: 'q',
      rook: 'r',
      bishop: 'b',
      knight: 'n',
      pawn: 'p',
    };
    const char = map[piece.type];
    return piece.color === 'white' ? char.toUpperCase() : char;
  };

  const rows: string[] = [];
  for (let row = 0; row < 8; row++) {
    let fenRow = '';
    let emptyCount = 0;
    for (let col = 0; col < 8; col++) {
      const square = board[row][col];
      if (square === null) {
        emptyCount++;
      } else {
        if (emptyCount > 0) {
          fenRow += emptyCount.toString();
          emptyCount = 0;
        }
        fenRow += pieceToFENChar(square);
      }
    }
    if (emptyCount > 0) {
      fenRow += emptyCount.toString();
    }
    rows.push(fenRow);
  }

  const piecePlacement = rows.join('/');
  const activeColor = currentTurn === 'white' ? 'w' : 'b';

  return `${piecePlacement} ${activeColor}`;
}