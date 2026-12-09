// bloom-deps:
import { Board, Position, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKingBasicMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  const color = piece!.color;

  const directions = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  const moves: Move[] = [];

  for (const dir of directions) {
    const to: Position = {
      row: pos.row + dir.row,
      col: pos.col + dir.col,
    };

    if (!isInBounds(to)) {
      continue;
    }

    const targetPiece = board[to.row][to.col];

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to,
    });
  }

  moves.sort((a, b) => {
    if (a.to.row !== b.to.row) {
      return a.to.row - b.to.row;
    }
    return a.to.col - b.to.col;
  });

  return moves;
}