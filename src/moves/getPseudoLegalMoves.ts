// bloom-deps:
import { Board, Position, Move, CastlingRights } from '../types';
import { getPawnMoves } from './pawnMoves';
import { getKnightMoves } from './knightMoves';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';
import { getQueenMoves } from './queenMoves';
import { getKingBasicMoves } from './kingBasicMoves';
import { getCastlingMoves } from './castlingMoves';

export function getPseudoLegalMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null,
  castlingRights: CastlingRights
): Move[] {
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('board must be an 8×8 array');
  }
  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 8) {
      throw new Error('board must be an 8×8 array');
    }
  }

  const { row, col } = position;
  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error('position coordinates are outside [0, 7] range');
  }

  const piece = board[row][col];
  if (piece === null || piece === undefined) {
    throw new Error('board[position.row][position.col] is null');
  }

  const { type, color } = piece;

  switch (type) {
    case 'pawn':
      return getPawnMoves(board, position, color, enPassantTarget);

    case 'knight':
      return getKnightMoves(board, position, color);

    case 'bishop':
      return getBishopMoves(board, position, color);

    case 'rook':
      return getRookMoves(board, position, color);

    case 'queen':
      return getQueenMoves(board, position, color);

    case 'king': {
      const basicMoves = getKingBasicMoves(board, position, color);
      const castlingMovesResult = getCastlingMoves(board, color, castlingRights);
      return [...basicMoves, ...castlingMovesResult];
    }

    default:
      return [];
  }
}