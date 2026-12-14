// bloom-deps:
import { Piece } from '../types';
import { getPieceChar } from '../types';

export function renderPiece(piece: Piece | null): string {
  if (piece === null) {
    return '';
  }
  return getPieceChar(piece);
}