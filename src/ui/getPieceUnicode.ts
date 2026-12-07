// bloom-deps:
import { Piece, PieceType, Color } from '../types';

const WHITE_UNICODE_MAP: Record<PieceType, string> = {
  [PieceType.King]: '♔',
  [PieceType.Queen]: '♕',
  [PieceType.Rook]: '♖',
  [PieceType.Bishop]: '♗',
  [PieceType.Knight]: '♘',
  [PieceType.Pawn]: '♙',
};

const BLACK_UNICODE_MAP: Record<PieceType, string> = {
  [PieceType.King]: '♚',
  [PieceType.Queen]: '♛',
  [PieceType.Rook]: '♜',
  [PieceType.Bishop]: '♝',
  [PieceType.Knight]: '♞',
  [PieceType.Pawn]: '♟',
};

export function getPieceUnicode(piece: Piece): string {
  if (piece === null || piece === undefined) {
    throw new Error('piece must not be null or undefined');
  }

  if (typeof piece !== 'object') {
    throw new TypeError('piece must be an object with required properties');
  }

  if (!('type' in piece) || !('color' in piece)) {
    throw new TypeError('piece must be an object with required properties: type and color');
  }

  const validTypes = Object.values(PieceType) as string[];
  if (!validTypes.includes(piece.type)) {
    throw new Error(`piece.type "${piece.type}" is not a valid PieceType enum value`);
  }

  const validColors = Object.values(Color) as string[];
  if (!validColors.includes(piece.color)) {
    throw new Error(`piece.color "${piece.color}" is not a valid Color enum value`);
  }

  if (piece.color === Color.White) {
    return WHITE_UNICODE_MAP[piece.type];
  } else {
    return BLACK_UNICODE_MAP[piece.type];
  }
}