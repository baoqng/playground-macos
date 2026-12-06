// bloom-deps:
import { Piece } from '../types';

const WHITE_SYMBOLS: Record<string, string> = {
  king: '\u2654',
  queen: '\u2655',
  rook: '\u2656',
  bishop: '\u2657',
  knight: '\u2658',
  pawn: '\u2659',
};

const BLACK_SYMBOLS: Record<string, string> = {
  king: '\u265A',
  queen: '\u265B',
  rook: '\u265C',
  bishop: '\u265D',
  knight: '\u265E',
  pawn: '\u265F',
};

const VALID_TYPES = new Set(['pawn', 'knight', 'bishop', 'rook', 'queen', 'king']);
const VALID_COLORS = new Set(['white', 'black']);

export function getPieceSymbol(piece: Piece): string {
  if (piece === null || piece === undefined) {
    throw new TypeError('piece must not be null or undefined');
  }

  if (typeof piece !== 'object') {
    throw new TypeError('piece must be an object');
  }

  if (!('type' in piece)) {
    throw new Error('piece is missing required property: type');
  }

  if (!('color' in piece)) {
    throw new Error('piece is missing required property: color');
  }

  if (!VALID_TYPES.has(piece.type)) {
    throw new TypeError(
      `piece.type must be one of [pawn, knight, bishop, rook, queen, king], received: ${piece.type}`
    );
  }

  if (!VALID_COLORS.has(piece.color)) {
    throw new TypeError(
      `piece.color must be one of [white, black], received: ${piece.color}`
    );
  }

  if (piece.color === 'white') {
    return WHITE_SYMBOLS[piece.type];
  } else {
    return BLACK_SYMBOLS[piece.type];
  }
}