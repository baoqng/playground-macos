// bloom-deps:
import { Piece } from '../types';

const PIECE_SYMBOLS: Record<string, Record<string, string>> = {
  general: { red: '帥', black: '將' },
  advisor: { red: '仕', black: '士' },
  elephant: { red: '相', black: '象' },
  horse: { red: '傌', black: '馬' },
  chariot: { red: '俥', black: '車' },
  cannon: { red: '炮', black: '砲' },
  soldier: { red: '兵', black: '卒' },
};

export function getPieceSymbol(piece: Piece | null | undefined): string {
  if (!piece) {
    return '';
  }
  const typeMap = PIECE_SYMBOLS[piece.type];
  if (!typeMap) {
    return '';
  }
  return typeMap[piece.color] ?? '';
}