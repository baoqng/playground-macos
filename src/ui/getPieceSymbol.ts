// bloom-deps:
import { Piece } from '../types';

export function getPieceSymbol(piece: Piece | null | undefined): string {
  if (piece == null) return '';

  const symbols: Record<string, Record<string, string>> = {
    red: {
      general: '帅',
      advisor: '仕',
      elephant: '相',
      horse: '傌',
      chariot: '俥',
      cannon: '砲',
      soldier: '兵',
    },
    black: {
      general: '将',
      advisor: '士',
      elephant: '象',
      horse: '马',
      chariot: '车',
      cannon: '炮',
      soldier: '卒',
    },
  };

  return symbols[piece.color]?.[piece.type] ?? '';
}