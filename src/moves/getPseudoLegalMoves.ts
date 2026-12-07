// bloom-deps:
import { Piece, Position, Move, CastlingRights } from '../types';
import { getPawnMoves } from './pawnMoves';
import { getKnightMoves } from './knightMoves';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';
import { getQueenMoves } from './queenMoves';
import { getKingBasicMoves } from './kingBasicMoves';
import { getCastlingMoves } from './castlingMoves';

export function getPseudoLegalMoves(
  board: (Piece | null)[][],
  position: Position,
  enPassantTarget: Position | null,
  castlingRights: CastlingRights
): Move[] {
  if (!board || board.length !== 8) {
    throw new Error('Board must be an 8x8 array');
  }
  for (let i = 0; i < 8; i++) {
    if (!board[i] || board[i].length !== 8) {
      throw new Error('Board must be an 8x8 array');
    }
  }

  const { row, col } = position;

  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error(`Position out of bounds: row=${row}, col=${col}`);
  }

  const piece = board[row][col];

  if (piece === null || piece === undefined) {
    throw new Error(`No piece at position row=${row}, col=${col}`);
  }

  switch (piece.type) {
    case 'pawn':
      return getPawnMoves(board, position, enPassantTarget);

    case 'knight':
      return getKnightMoves(board, position);

    case 'bishop':
      return getBishopMoves(board, position);

    case 'rook':
      return getRookMoves(board, position);

    case 'queen':
      return getQueenMoves(board, position);

    case 'king': {
      const basicMoves = getKingBasicMoves(board, position);
      const castling = getCastlingMoves(board, piece.color, castlingRights);
      return [...basicMoves, ...castling];
    }

    default:
      return [];
  }
}