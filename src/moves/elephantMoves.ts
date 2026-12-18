// bloom-deps:
import { Board, Position, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const directions: Array<[number, number]> = [
    [-2, -2],
    [-2, 2],
    [2, -2],
    [2, 2],
  ];

  for (const [dRow, dCol] of directions) {
    const blockRow = pos.row + dRow / 2;
    const blockCol = pos.col + dCol / 2;

    if (board[blockRow] === undefined || board[blockRow][blockCol] === undefined) {
      continue;
    }

    if (board[blockRow][blockCol] !== null) {
      continue;
    }

    const targetRow = pos.row + dRow;
    const targetCol = pos.col + dCol;

    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    if (color === 'red' && targetRow < 5) {
      continue;
    }

    if (color === 'black' && targetRow > 4) {
      continue;
    }

    const targetCell = board[targetRow][targetCol];
    if (targetCell !== null && targetCell.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}