// bloom-deps:
import { Board, Position, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKnightMoves(board: Board, pos: Position): Move[] {
  const moves: Move[] = [];
  const knight = board[pos.row][pos.col];
  const knightColor = knight ? knight.color : null;

  const offsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];

  for (const [dRow, dCol] of offsets) {
    const to: Position = { row: pos.row + dRow, col: pos.col + dCol };

    if (!isInBounds(to)) {
      continue;
    }

    const targetPiece = board[to.row][to.col];

    if (targetPiece && targetPiece.color === knightColor) {
      continue;
    }

    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to,
    };

    if (targetPiece && targetPiece.color !== knightColor) {
      move.capturedPiecePos = { row: to.row, col: to.col };
    }

    moves.push(move);
  }

  return moves;
}