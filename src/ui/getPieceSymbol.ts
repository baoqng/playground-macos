// bloom-deps:
import { Piece } from '../types';

export function getPieceSymbol(piece: Piece | null): string {
  if (piece === null) {
    return '';
  }

  const symbols: Record<string, Record<string, string>> = {
    general: { red: '帥', black: '將' },
    advisor: { red: '仕', black: '士' },
    elephant: { red: '相', black: '象' },
    horse: { red: '傌', black: '馬' },
    chariot: { red: '俥', black: '車' },
    cannon: { red: '炮', black: '砲' },
    soldier: { red: '兵', black: '卒' },
  };

  return symbols[piece.type][piece.color];
}