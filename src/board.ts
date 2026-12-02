import { Board, Piece, PieceColor, PieceType, Position } from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  const backRankOrder: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  // Black occupies rows 0-1 (row 0 = back rank, row 1 = pawns)
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: PieceColor.Black, hasMoved: false };
    board[1][col] = { type: PieceType.Pawn, color: PieceColor.Black, hasMoved: false };
  }

  // White occupies rows 6-7 (row 6 = pawns, row 7 = back rank)
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: PieceColor.White, hasMoved: false };
    board[7][col] = { type: backRankOrder[col], color: PieceColor.White, hasMoved: false };
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  if (!Array.isArray(board)) {
    throw new TypeError('cloneBoard: board must be an array');
  }
  return board.map((row) => {
    if (!Array.isArray(row)) {
      throw new TypeError('cloneBoard: each row must be an array');
    }
    return row.map((cell) => {
      if (cell === null) return null;
      return { ...cell };
    });
  });
}

export function getPiece(board: Board, pos: Position): Piece | null {
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('getPiece: pos must be a Position object');
  }
  if (typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('getPiece: pos.row and pos.col must be numbers');
  }
  if (!isInBounds(pos)) {
    throw new Error(`getPiece: position (${pos.row}, ${pos.col}) is out of bounds`);
  }
  if (!Array.isArray(board) || !Array.isArray(board[pos.row])) {
    throw new TypeError('getPiece: board must be a valid 8x8 Board');
  }
  return board[pos.row][pos.col];
}

export function setPiece(board: Board, pos: Position, piece: Piece | null): void {
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('setPiece: pos must be a Position object');
  }
  if (typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('setPiece: pos.row and pos.col must be numbers');
  }
  if (!isInBounds(pos)) {
    throw new Error(`setPiece: position (${pos.row}, ${pos.col}) is out of bounds`);
  }
  if (!Array.isArray(board) || !Array.isArray(board[pos.row])) {
    throw new TypeError('setPiece: board must be a valid 8x8 Board');
  }
  if (piece !== null) {
    if (typeof piece !== 'object') {
      throw new TypeError('setPiece: piece must be a Piece object or null');
    }
    const validTypes = Object.values(PieceType) as string[];
    const validColors = Object.values(PieceColor) as string[];
    if (!validTypes.includes(piece.type as string)) {
      throw new Error(`setPiece: invalid piece type "${piece.type}"`);
    }
    if (!validColors.includes(piece.color as string)) {
      throw new Error(`setPiece: invalid piece color "${piece.color}"`);
    }
    if (typeof piece.hasMoved !== 'boolean') {
      throw new TypeError('setPiece: piece.hasMoved must be a boolean');
    }
  }
  board[pos.row][pos.col] = piece;
}

export function isInBounds(pos: Position): boolean {
  if (typeof pos !== 'object' || pos === null) {
    return false;
  }
  if (typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    return false;
  }
  return pos.row >= 0 && pos.row <= 7 && pos.col >= 0 && pos.col <= 7;
}

export function findKing(board: Board, color: PieceColor): Position | null {
  if (!Array.isArray(board)) {
    throw new TypeError('findKing: board must be a valid Board');
  }
  const validColors = Object.values(PieceColor) as string[];
  if (!validColors.includes(color as string)) {
    throw new TypeError(`findKing: invalid color "${color}"`);
  }
  for (let row = 0; row < 8; row++) {
    if (!Array.isArray(board[row])) continue;
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === PieceType.King && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}