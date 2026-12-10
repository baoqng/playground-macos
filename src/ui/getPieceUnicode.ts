// bloom-deps:
import { Piece } from '../types';

export function getPieceUnicode(piece: Piece): string {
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

  const colorMap = unicodeMap[piece.color];
  if (!colorMap) {
    throw new Error(`Unknown piece color: ${piece.color}`);
  }

  const unicode = colorMap[piece.type];
  if (!unicode) {
    throw new Error(`Unknown piece type: ${piece.type}`);
  }

  return unicode;
}