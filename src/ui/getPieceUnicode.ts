// bloom-deps:
import { Piece, PieceType, Color } from '../types';

const UNICODE_MAP: Record<Color, Record<PieceType, string>> = {
  [Color.White]: {
    [PieceType.King]: '♔',
    [PieceType.Queen]: '♕',
    [PieceType.Rook]: '♖',
    [PieceType.Bishop]: '♗',
    [PieceType.Knight]: '♘',
    [PieceType.Pawn]: '♙',
  },
  [Color.Black]: {
    [PieceType.King]: '♚',
    [PieceType.Queen]: '♛',
    [PieceType.Rook]: '♜',
    [PieceType.Bishop]: '♝',
    [PieceType.Knight]: '♞',
    [PieceType.Pawn]: '♟',
  },
};

export function getPieceUnicode(piece: Piece): string {
  return UNICODE_MAP[piece.color][piece.type];
}