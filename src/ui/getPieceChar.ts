// bloom-deps:
import { Piece } from '../types';

export function getPieceChar(piece: Piece): string {
  if (piece == null) {
    return '';
  }

  const redChars: Record<string, string> = {
    general: '帥',
    advisor: '仕',
    elephant: '相',
    horse: '傌',
    chariot: '俥',
    cannon: '砲',
    soldier: '兵',
  };

  const blackChars: Record<string, string> = {
    general: '將',
    advisor: '士',
    elephant: '象',
    horse: '馬',
    chariot: '車',
    cannon: '炮',
    soldier: '卒',
  };

  if (piece.color === 'red') {
    const char = redChars[piece.type];
    return char !== undefined ? char : '';
  } else if (piece.color === 'black') {
    const char = blackChars[piece.type];
    return char !== undefined ? char : '';
  }

  return '';
}