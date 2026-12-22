// bloom-deps:
import { Piece } from '../types';

export function pieceToSymbol(piece: Piece | null): string {
  if (piece === null) return '';

  const symbols: Record<string, Record<string, string>> = {
    General:  { red: '帥', black: '將' },
    Advisor:  { red: '仕', black: '士' },
    Elephant: { red: '相', black: '象' },
    Horse:    { red: '傌', black: '馬' },
    Chariot:  { red: '俥', black: '車' },
    Cannon:   { red: '炮', black: '砲' },
    Soldier:  { red: '兵', black: '卒' },
  };

  return symbols[piece.type][piece.color];
}