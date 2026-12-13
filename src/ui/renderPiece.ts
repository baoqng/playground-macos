// bloom-deps:
import { Piece, PIECE_CHARS } from '../types';

export function renderPiece(piece: Piece | null): string {
  if (piece === null) {
    return '';
  }
  const key = `${piece.color}_${piece.type}`;
  return PIECE_CHARS[key] ?? '';
}