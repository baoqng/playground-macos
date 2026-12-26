// bloom-deps:
import { Piece } from '../types';

const symbolMap: Record<string, Record<string, string>> = {
  red: {
    general: '帥',
    advisor: '仕',
    elephant: '相',
    horse: '傌',
    chariot: '俥',
    cannon: '炮',
    soldier: '兵',
  },
  black: {
    general: '將',
    advisor: '士',
    elephant: '象',
    horse: '馬',
    chariot: '車',
    cannon: '砲',
    soldier: '卒',
  },
};

export function pieceToSymbol(piece: Piece | null): string {
  if (piece === null) {
    return '';
  }
  const colorMap = symbolMap[piece.color];
  if (!colorMap) {
    return '';
  }
  const symbol = colorMap[piece.type];
  if (!symbol) {
    return '';
  }
  return symbol;
}