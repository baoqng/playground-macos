// bloom-deps:
import { Move, Piece, PieceType } from '../types';

const VALID_PIECE_TYPES: PieceType[] = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];

const PIECE_SYMBOLS: Partial<Record<PieceType, string>> = {
  knight: 'N',
  bishop: 'B',
  rook: 'R',
  queen: 'Q',
  king: 'K',
};

const PROMOTION_SYMBOLS: Partial<Record<PieceType, string>> = {
  queen: 'Q',
  rook: 'R',
  bishop: 'B',
  knight: 'N',
};

function validateCoordinate(coord: number, name: string): void {
  if (typeof coord !== 'number' || !Number.isInteger(coord) || coord < 0 || coord > 7) {
    throw new Error(`Invalid coordinate for ${name}: must be an integer between 0 and 7, got ${coord}`);
  }
}

function colToFile(col: number): string {
  return String.fromCharCode('a'.charCodeAt(0) + col);
}

function rowToRank(row: number): string {
  // row 0 = rank 8, row 7 = rank 1
  return String(8 - row);
}

function squareToAlgebraic(row: number, col: number): string {
  return colToFile(col) + rowToRank(row);
}

export function formatMove(move: Move, piece: Piece): string {
  // Validate piece
  if (piece === null || piece === undefined) {
    throw new Error('piece must not be null or undefined');
  }

  if (typeof piece !== 'object') {
    throw new TypeError('piece must be an object');
  }

  if (!VALID_PIECE_TYPES.includes(piece.type)) {
    throw new Error(`piece.type is not a recognized PieceType: ${piece.type}`);
  }

  // Validate move
  if (move === null || move === undefined) {
    throw new Error('move must not be null or undefined');
  }

  if (!move.from || typeof move.from !== 'object') {
    throw new Error('move.from must be a valid square object');
  }

  if (!move.to || typeof move.to !== 'object') {
    throw new Error('move.to must be a valid square object');
  }

  validateCoordinate(move.from.row, 'move.from.row');
  validateCoordinate(move.from.col, 'move.from.col');
  validateCoordinate(move.to.row, 'move.to.row');
  validateCoordinate(move.to.col, 'move.to.col');

  // Validate business rules
  if (move.isCastling && piece.type !== 'king') {
    throw new Error('move.isCastling is true but piece.type is not king');
  }

  if (move.isEnPassant && piece.type !== 'pawn') {
    throw new Error('move.isEnPassant is true but piece.type is not pawn');
  }

  if (move.promotion !== undefined) {
    if (piece.type !== 'pawn') {
      throw new Error('move.promotion is defined but piece.type is not pawn');
    }
    if (!VALID_PIECE_TYPES.includes(move.promotion)) {
      throw new Error(`move.promotion is not a valid PieceType: ${move.promotion}`);
    }
    if (!(move.promotion in PROMOTION_SYMBOLS)) {
      throw new Error(`move.promotion type cannot be used as promotion piece: ${move.promotion}`);
    }
  }

  // Handle castling
  if (move.isCastling) {
    // Kingside: king moves to col 6, Queenside: king moves to col 2
    if (move.to.col >= 4) {
      return 'O-O';
    } else {
      return 'O-O-O';
    }
  }

  const toSquare = squareToAlgebraic(move.to.row, move.to.col);
  const isCapture = move.capturedPiece !== undefined;

  let result = '';

  if (piece.type === 'pawn') {
    if (isCapture) {
      // Pawn capture: starts with source file
      const sourceFile = colToFile(move.from.col);
      result = sourceFile + 'x' + toSquare;
    } else {
      // Pawn push: just destination
      result = toSquare;
    }

    // Handle promotion
    if (move.promotion !== undefined) {
      const promotionSymbol = PROMOTION_SYMBOLS[move.promotion];
      result += '=' + promotionSymbol;
    }
  } else {
    // Non-pawn piece
    const pieceSymbol = PIECE_SYMBOLS[piece.type] ?? '';
    if (isCapture) {
      result = pieceSymbol + 'x' + toSquare;
    } else {
      result = pieceSymbol + toSquare;
    }
  }

  return result;
}