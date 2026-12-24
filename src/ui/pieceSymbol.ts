// bloom-deps:
import { Piece } from '../types';

export function getPieceSymbol(piece: Piece | null): string {
  if (piece === null) return '';

  const symbols: Record<string, Record<string, string>> = {
    general: { red: '帅', black: '将' },
    advisor: { red: '仕', black: '士' },
    elephant: { red: '相', black: '象' },
    horse: { red: '傌', black: '马' },
    chariot: { red: '車', black: '车' },
    cannon: { red: '砲', black: '炮' },
    soldier: { red: '兵', black: '卒' },
  };

  const typeSymbols = symbols[piece.type];
  if (!typeSymbols) return '';

  return typeSymbols[piece.color] ?? '';
}