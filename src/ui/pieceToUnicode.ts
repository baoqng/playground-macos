// bloom-deps:
import { Piece } from '../types';

const unicodeMap: Record<string, Record<string, string>> = {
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
  const colorMap = unicodeMap[piece.color];
  if (!colorMap) {
    return '';
  }
  const symbol = colorMap[piece.type];
  if (symbol === undefined || symbol === null) {
    return '';
  }
  return symbol;
}