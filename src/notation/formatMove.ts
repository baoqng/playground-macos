// bloom-deps:
import { Move, Piece, PieceType } from '../types';

const VALID_PIECE_TYPES: PieceType[] = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
const VALID_COLORS = ['white', 'black'];
const VALID_PROMOTION_PIECES: PieceType[] = ['knight', 'bishop', 'rook', 'queen'];
const VALID_CASTLING_SIDES = ['kingside', 'queenside'];

const PIECE_SYMBOLS: Partial<Record<PieceType, string>> = {
  knight: 'N',
  bishop: 'B',
  rook: 'R',
  queen: 'Q',
  king: 'K',
};

const PROMOTION_SYMBOLS: Partial<Record<PieceType, string>> = {
  knight: 'N',
  bishop: 'B',
  rook: 'R',
  queen: 'Q',
};

function colToFile(col: number): string {
  return String.fromCharCode('a'.charCodeAt(0) + col);
}

function rowToRank(row: number): number {
  return 8 - row;
}

function validatePosition(pos: { row: number; col: number }, label: string): void {
  if (
    typeof pos.row !== 'number' ||
    typeof pos.col !== 'number' ||
    pos.row < 0 ||
    pos.row > 7 ||
    pos.col < 0 ||
    pos.col > 7 ||
    !Number.isInteger(pos.row) ||
    !Number.isInteger(pos.col)
  ) {
    throw new Error(
      `Invalid position for ${label}: row and col must be integers in [0,7], got row=${pos.row}, col=${pos.col}`
    );
  }
}

export function formatMove(move: Move, piece: Piece): string {
  // Validate piece
  if (!piece || typeof piece !== 'object') {
    throw new TypeError('piece must be a valid Piece object');
  }
  if (!VALID_COLORS.includes(piece.color)) {
    throw new Error(`Invalid piece color: ${piece.color}. Must be 'white' or 'black'`);
  }
  if (!VALID_PIECE_TYPES.includes(piece.type)) {
    throw new Error(
      `Invalid piece type: ${piece.type}. Must be one of ${VALID_PIECE_TYPES.join(', ')}`
    );
  }

  // Validate move
  if (!move || typeof move !== 'object') {
    throw new TypeError('move must be a valid Move object');
  }

  validatePosition(move.from, 'move.from');
  validatePosition(move.to, 'move.to');

  // Validate castling
  if (move.isCastling) {
    if (!move.castlingSide || !VALID_CASTLING_SIDES.includes(move.castlingSide)) {
      throw new Error(
        `Invalid or missing castlingSide for castling move. Must be 'kingside' or 'queenside', got: ${move.castlingSide}`
      );
    }
  }

  // Validate promotion
  if (move.isPromotion) {
    if (!move.promotionPiece || !VALID_PROMOTION_PIECES.includes(move.promotionPiece)) {
      throw new Error(
        `Invalid or missing promotionPiece for promotion move. Must be one of ${VALID_PROMOTION_PIECES.join(', ')}, got: ${move.promotionPiece}`
      );
    }
  }

  // Handle castling
  if (move.isCastling) {
    return move.castlingSide === 'kingside' ? 'O-O' : 'O-O-O';
  }

  const toFile = colToFile(move.to.col);
  const toRank = rowToRank(move.to.row);
  const toSquare = `${toFile}${toRank}`;

  const isCapture = !!move.capture || !!move.isEnPassant;

  if (piece.type === 'pawn') {
    let notation = '';

    if (isCapture) {
      const fromFile = colToFile(move.from.col);
      notation = `${fromFile}x${toSquare}`;
    } else {
      notation = toSquare;
    }

    if (move.isEnPassant) {
      notation += ' e.p.';
    }

    if (move.isPromotion && move.promotionPiece) {
      const promoSymbol = PROMOTION_SYMBOLS[move.promotionPiece];
      notation += `=${promoSymbol}`;
    }

    return notation;
  }

  // Non-pawn piece
  const pieceSymbol = PIECE_SYMBOLS[piece.type] ?? '';
  const captureStr = isCapture ? 'x' : '';
  let notation = `${pieceSymbol}${captureStr}${toSquare}`;

  if (move.isPromotion && move.promotionPiece) {
    const promoSymbol = PROMOTION_SYMBOLS[move.promotionPiece];
    notation += `=${promoSymbol}`;
  }

  return notation;
}