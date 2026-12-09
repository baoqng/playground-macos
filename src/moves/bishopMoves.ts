// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';
import { getPieceAt } from '../utils/getPieceAt';

export function getBishopMoves(board: (Piece | null)[][], pos: Position, color: Color): Move[] {
  if (board === null || board === undefined) {
    throw new Error('board is null or undefined');
  }
  if (pos === null || pos === undefined) {
    throw new Error('pos is null or undefined');
  }
  if (color === null || color === undefined) {
    throw new Error('color is null or undefined');
  }

  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('board dimensions are not 8x8');
  }
  for (let i = 0; i < board.length; i++) {
    const row = board[i];
    if (row === null || row === undefined || !Array.isArray(row)) {
      throw new Error(`Row ${i} in board is null, undefined, or not an array`);
    }
    if (row.length !== 8) {
      throw new Error('board dimensions are not 8x8');
    }
  }

  if (
    pos.row === null ||
    pos.row === undefined ||
    pos.col === null ||
    pos.col === undefined ||
    !Number.isInteger(pos.row) ||
    !Number.isInteger(pos.col) ||
    pos.row < 0 ||
    pos.row > 7 ||
    pos.col < 0 ||
    pos.col > 7
  ) {
    throw new Error('pos.row or pos.col is not a valid integer or is outside [0, 7]');
  }

  const moves: Move[] = [];

  const directions = [
    { rowDelta: -1, colDelta: -1 },
    { rowDelta: -1, colDelta: 1 },
    { rowDelta: 1, colDelta: -1 },
    { rowDelta: 1, colDelta: 1 },
  ];

  for (const direction of directions) {
    let currentRow = pos.row + direction.rowDelta;
    let currentCol = pos.col + direction.colDelta;

    while (true) {
      const currentPos: Position = { row: currentRow, col: currentCol };

      if (!isInBounds(currentPos)) {
        break;
      }

      const piece = getPieceAt(board, currentPos);

      if (piece !== null) {
        if (piece.color !== color) {
          moves.push({
            from: { row: pos.row, col: pos.col },
            to: { row: currentRow, col: currentCol },
          });
        }
        break;
      }

      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: currentRow, col: currentCol },
      });

      currentRow += direction.rowDelta;
      currentCol += direction.colDelta;
    }
  }

  return moves;
}