// bloom-deps:
import { Piece } from '../types';
import { PieceType, Color } from '../types';

const PIECE_SYMBOLS: Record<Color, Record<PieceType, string>> = {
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

export function getPieceSymbol(piece: Piece): string {
  return PIECE_SYMBOLS[piece.color][piece.type];
}