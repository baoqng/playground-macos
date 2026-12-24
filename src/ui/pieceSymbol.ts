// bloom-deps:
import { Piece } from '../types';

export function getPieceSymbol(piece: Piece | null | undefined): string {
  if (piece == null) return '';

  const redMap: Record<string, string> = {
    general: '帥',
    advisor: '仕',
    elephant: '相',
    horse: '傌',
    chariot: '俥',
    cannon: '炮',
    soldier: '兵',
  };

  const blackMap: Record<string, string> = {
    general: '將',
    advisor: '士',
    elephant: '象',
    horse: '馬',
    chariot: '車',
    cannon: '砲',
    soldier: '卒',
  };

  if (piece.color === 'red') {
    return redMap[piece.type] ?? '?';
  } else {
    return blackMap[piece.type] ?? '?';
  }
}