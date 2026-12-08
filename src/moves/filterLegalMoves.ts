// bloom-deps:
import { Board, Move, Color } from '../types';
import { applyMove } from '../board/applyMove';
import { isKingInCheck } from '../detection/isKingInCheck';

export function filterLegalMoves(
  board: Board,
  moves: Move[],
  color: Color
): Move[] {
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('board must be an 8×8 array structure');
  }
  for (let i = 0; i < board.length; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 8) {
      throw new Error('board must be an 8×8 array structure');
    }
  }

  if (color !== 'white' && color !== 'black') {
    throw new Error('color must be either "white" or "black"');
  }

  for (const move of moves) {
    const { from, to } = move;
    if (
      from.row < 0 || from.row > 7 ||
      from.col < 0 || from.col > 7 ||
      to.row < 0 || to.row > 7 ||
      to.col < 0 || to.col > 7
    ) {
      throw new Error('move positions must be within the range [0, 7]');
    }
  }

  return moves.filter((move) => {
    const newBoard = applyMove(board, move);
    return !isKingInCheck(newBoard, color);
  });
}