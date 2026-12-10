// bloom-deps:
import { Piece } from '../types';

const PIECE_SYMBOLS: Record<string, Record<string, string>> = {
  white: {
    king: '♔',
    queen: '♕',
    rook: '♖',
    bishop: '♗',
    knight: '♘',
    pawn: '♙',
  },
  black: {
    king: '♚',
    queen: '♛',
    rook: '♜',
    bishop: '♝',
    knight: '♞',
    pawn: '♟',
  },
};

export function getPieceSymbol(piece: Piece | null | undefined): string {
  if (piece == null) {
    return '';
  }
  return PIECE_SYMBOLS[piece.color]?.[piece.type] ?? '';
}