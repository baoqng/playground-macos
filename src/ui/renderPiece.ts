// bloom-deps:
import type { Piece } from '../types';
import { PIECE_CHARS } from '../types';

export function renderPiece(piece: Piece | null | undefined): string {
  try {
    if (piece == null) {
      return '';
    }

    const colorMap = PIECE_CHARS[piece.color];
    if (!colorMap) {
      return '';
    }

    const char = colorMap[piece.type];
    if (!char) {
      return '';
    }

    return char;
  } catch {
    return '';
  }
}