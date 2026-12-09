import { Board, Position, Move } from '../types';
import { getBishopMoves } from './getBishopMoves';
import { getRookMoves } from './getRookMoves';

export function getQueenMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'queen') {
    return [];
  }

  const rookMoves = getRookMoves(board, pos);
  const bishopMoves = getBishopMoves(board, pos);

  const captures: Move[] = [];
  const nonCaptures: Move[] = [];

  for (const move of [...rookMoves, ...bishopMoves]) {
    if (move.capturedPiecePos !== undefined) {
      captures.push(move);
    } else {
      nonCaptures.push(move);
    }
  }

  return [...captures, ...nonCaptures];
}