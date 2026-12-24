// bloom-deps:
import { Piece } from '../types';

const RED_CHARS: Record<string, string> = {
  general: '帥',
  advisor: '仕',
  elephant: '相',
  horse: '傌',
  chariot: '俥',
  cannon: '炮',
  soldier: '兵',
};

const BLACK_CHARS: Record<string, string> = {
  general: '將',
  advisor: '士',
  elephant: '象',
  horse: '馬',
  chariot: '車',
  cannon: '砲',
  soldier: '卒',
};

export function getPieceChar(piece: Piece): string {
  if (piece.color === 'red') {
    return RED_CHARS[piece.type];
  } else {
    return BLACK_CHARS[piece.type];
  }
}