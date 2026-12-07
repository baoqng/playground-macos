// bloom-deps:
import { Piece } from '../types';

const UNICODE_MAP: Record<string, Record<string, string>> = {
  white: {
    king: '♔',
    queen: '♕',
    rook: '♖',
    bishop: '♗',
    knight: '♘',
    pawn: '♙',
  },
  black: {
    king: '♚',
    queen: '♛',
    rook: '♜',
    bishop: '♝',
    knight: '♞',
    pawn: '♟',
  },
};

export function getPieceUnicode(piece: Piece): string {
  if (piece === null || piece === undefined) {
    throw new TypeError('piece must not be null or undefined');
  }

  if (typeof piece !== 'object') {
    throw new TypeError('piece must be an object');
  }

  const validTypes = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
  const validColors = ['white', 'black'];

  if (!validTypes.includes(piece.type)) {
    throw new TypeError(`piece.type "${piece.type}" is not a valid PieceType`);
  }

  if (!validColors.includes(piece.color)) {
    throw new TypeError(`piece.color "${piece.color}" is not a valid Color`);
  }

  const colorMap = UNICODE_MAP[piece.color];
  if (!colorMap) {
    throw new Error(`Invalid color: ${piece.color}`);
  }

  const unicode = colorMap[piece.type];
  if (!unicode) {
    throw new Error(`Invalid piece type: ${piece.type}`);
  }

  return unicode;
}