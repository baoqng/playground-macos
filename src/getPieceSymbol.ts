// bloom-deps:
import { Piece, PieceType, Color } from './types';

export function getPieceSymbol(piece: Piece): string {
  if (piece == null) {
    return '';
  }

  if (piece.color === Color.RED) {
    switch (piece.type) {
      case PieceType.GENERAL:  return '帥';
      case PieceType.ADVISOR:  return '仕';
      case PieceType.ELEPHANT: return '相';
      case PieceType.HORSE:    return '傌';
      case PieceType.CHARIOT:  return '俥';
      case PieceType.CANNON:   return '砲';
      case PieceType.SOLDIER:  return '兵';
      default:                 return '';
    }
  } else if (piece.color === Color.BLACK) {
    switch (piece.type) {
      case PieceType.GENERAL:  return '將';
      case PieceType.ADVISOR:  return '士';
      case PieceType.ELEPHANT: return '象';
      case PieceType.HORSE:    return '馬';
      case PieceType.CHARIOT:  return '車';
      case PieceType.CANNON:   return '炮';
      case PieceType.SOLDIER:  return '卒';
      default:                 return '';
    }
  }

  return '';
}