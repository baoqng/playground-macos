// bloom-deps:
import {
  Board,
  Piece,
  PieceColor,
  PieceType,
  Position,
} from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  // Black occupies rows 0-1
  const blackBackRow: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: blackBackRow[col], color: PieceColor.Black };
    board[1][col] = { type: PieceType.Pawn, color: PieceColor.Black };
  }

  // White occupies rows 6-7
  const whiteBackRow: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: PieceColor.White };
    board[7][col] = { type: whiteBackRow[col], color: PieceColor.White };
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) =>
    row.map((piece) => (piece ? { ...piece } : null))
  );
}

export function getPiece(board: Board, pos: Position): Piece | null {
  if (!isInBounds(pos)) {
    return null;
  }
  return board[pos.row][pos.col];
}

export function setPiece(board: Board, pos: Position, piece: Piece | null): Board {
  if (!isInBounds(pos)) {
    throw new Error(`Position (${pos.row}, ${pos.col}) is out of bounds`);
  }
  const newBoard = cloneBoard(board);
  newBoard[pos.row][pos.col] = piece ? { ...piece } : null;
  return newBoard;
}

export function isInBounds(pos: Position): boolean {
  return pos.row >= 0 && pos.row <= 7 && pos.col >= 0 && pos.col <= 7;
}

export function findKing(board: Board, color: PieceColor): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.type === PieceType.King && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}