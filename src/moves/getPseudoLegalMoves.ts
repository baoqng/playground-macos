// bloom-deps:
import { Board, Position, GameState, Move } from '../types';
import { getPawnMoves } from './pawnMoves';
import { getKnightMoves } from './knightMoves';
import { getSlidingMoves } from './slidingMoves';
import { getKingMoves } from './kingMoves';
import { getCastlingMoves } from './castlingMoves';

export function getPseudoLegalMoves(
  board: Board,
  pos: Position,
  enPassantTarget: Position | null,
  castlingRights: GameState['castlingRights']
): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  let moves: Move[] = [];

  switch (piece.type) {
    case 'pawn':
      moves = getPawnMoves(board, pos, enPassantTarget);
      break;
    case 'knight':
      moves = getKnightMoves(board, pos);
      break;
    case 'bishop':
    case 'rook':
    case 'queen':
      moves = getSlidingMoves(board, pos);
      break;
    case 'king':
      moves = [
        ...getKingMoves(board, pos),
        ...getCastlingMoves(board, piece.color, castlingRights),
      ];
      break;
    default:
      moves = [];
      break;
  }

  const seen = new Set<string>();
  const unique: Move[] = [];

  for (const move of moves) {
    const key = `${move.from.row},${move.from.col},${move.to.row},${move.to.col}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(move);
    }
  }

  return unique;
}