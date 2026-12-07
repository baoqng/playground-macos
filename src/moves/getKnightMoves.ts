// bloom-deps:
import { BoardState, Square, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKnightMoves(board: BoardState, square: Square): Move[] {
  const moves: Move[] = [];

  const piece = board.board[square.row][square.col];
  if (piece === null) {
    return moves;
  }

  const knightColor = piece.color;

  const offsets: [number, number][] = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];

  for (const [rowOffset, colOffset] of offsets) {
    const targetRow = square.row + rowOffset;
    const targetCol = square.col + colOffset;

    if (!isInBounds(targetRow, targetCol)) {
      continue;
    }

    const targetPiece = board.board[targetRow][targetCol];

    if (targetPiece !== null && targetPiece.color === knightColor) {
      continue;
    }

    const move: Move = {
      from: { row: square.row, col: square.col },
      to: { row: targetRow, col: targetCol },
    };

    if (targetPiece !== null && targetPiece.color !== knightColor) {
      move.capture = true;
    } else {
      move.capture = false;
    }

    moves.push(move);
  }

  return moves;
}