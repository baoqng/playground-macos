// bloom-deps:
import { Board, Position, Move } from '../types';

export function getKnightMoves(board: Board, position: Position): Move[] {
  if (board === undefined || board === null) {
    throw new Error('Board is required');
  }

  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('Board must be an 8x8 array');
  }

  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 8) {
      throw new Error('Board must be an 8x8 array');
    }
  }

  if (position === undefined || position === null) {
    throw new Error('Position is required');
  }

  if (
    typeof position.row !== 'number' ||
    typeof position.col !== 'number' ||
    position.row < 0 ||
    position.row > 7 ||
    position.col < 0 ||
    position.col > 7
  ) {
    throw new Error('Position is out of board bounds');
  }

  const piece = board[position.row][position.col];

  if (piece === null || piece === undefined) {
    throw new Error('No piece at the given position');
  }

  if (piece.type !== 'knight') {
    throw new Error('Piece at position is not a knight');
  }

  const knightOffsets: Array<[number, number]> = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];

  const moves: Move[] = [];

  for (const [rowOffset, colOffset] of knightOffsets) {
    const toRow = position.row + rowOffset;
    const toCol = position.col + colOffset;

    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      continue;
    }

    const targetSquare = board[toRow][toCol];

    if (targetSquare !== null && targetSquare !== undefined && targetSquare.color === piece.color) {
      continue;
    }

    const move: Move = {
      from: { row: position.row, col: position.col },
      to: { row: toRow, col: toCol },
      capture: targetSquare !== null && targetSquare !== undefined ? targetSquare : null,
    };

    moves.push(move);
  }

  return moves;
}