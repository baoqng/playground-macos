// bloom-deps:
import { BoardState, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

const KNIGHT_OFFSETS: [number, number][] = [
  [-2, -1], [-2, 1],
  [-1, -2], [-1, 2],
  [1, -2],  [1, 2],
  [2, -1],  [2, 1],
];

export function getKnightMoves(board: BoardState, pos: Position, color: Color): Move[] {
  const moves: Move[] = [];

  for (const [dr, dc] of KNIGHT_OFFSETS) {
    const to: Position = { row: pos.row + dr, col: pos.col + dc };

    if (!isInBounds(to)) {
      continue;
    }

    const targetPiece = board[to.row][to.col];

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    const move: Move = {
      from: pos,
      to,
      isEnPassant: false,
      isCastling: false,
      isPromotion: false,
    };

    if (targetPiece !== null && targetPiece.color !== color) {
      move.capturedPiecePos = { row: to.row, col: to.col };
    }

    moves.push(move);
  }

  return moves;
}