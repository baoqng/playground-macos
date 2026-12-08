// bloom-deps:
import { Piece } from '../types';

const UNICODE_MAP: Record<string, Record<string, string>> = {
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

export function pieceToUnicode(piece: Piece): string {
  return UNICODE_MAP[piece.color][piece.type];
}