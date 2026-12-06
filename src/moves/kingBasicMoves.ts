// bloom-deps:
import { Board, Position, Move, Piece } from '../types';

export function getKingBasicMoves(board: Board, position: Position): Move[] {
  if (board === null || board === undefined) {
    throw new Error('board must not be null or undefined');
  }
  if (position === null || position === undefined) {
    throw new Error('position must not be null or undefined');
  }
  if (
    typeof position.row !== 'number' ||
    typeof position.col !== 'number' ||
    !Number.isInteger(position.row) ||
    !Number.isInteger(position.col) ||
    position.row < 0 ||
    position.row > 7 ||
    position.col < 0 ||
    position.col > 7
  ) {
    throw new Error('position.row and position.col must be integers in [0, 7]');
  }
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('board must be an 8x8 2D array');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('board must be an 8x8 2D array');
    }
  }
  const piece = board[position.row][position.col];
  if (piece === null || piece === undefined) {
    throw new Error('board[position.row][position.col] must not be null; expected a king Piece');
  }
  if (typeof piece !== 'object' || !('type' in piece) || !('color' in piece)) {
    throw new Error('board[position.row][position.col] must be a valid Piece');
  }
  if (piece.type !== 'king') {
    throw new Error('board[position.row][position.col].type must be "king"');
  }

  const kingColor = piece.color;
  const moves: Move[] = [];

  const directions = [
    { rowDelta: -1, colDelta: -1 },
    { rowDelta: -1, colDelta:  0 },
    { rowDelta: -1, colDelta:  1 },
    { rowDelta:  0, colDelta: -1 },
    { rowDelta:  0, colDelta:  1 },
    { rowDelta:  1, colDelta: -1 },
    { rowDelta:  1, colDelta:  0 },
    { rowDelta:  1, colDelta:  1 },
  ];

  for (const { rowDelta, colDelta } of directions) {
    const toRow = position.row + rowDelta;
    const toCol = position.col + colDelta;

    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      continue;
    }

    const targetPiece: Piece | null = board[toRow][toCol];

    if (targetPiece !== null && targetPiece !== undefined) {
      if (targetPiece.color === kingColor) {
        continue;
      }
      moves.push({
        from: { row: position.row, col: position.col },
        to: { row: toRow, col: toCol },
        capture: targetPiece,
      });
    } else {
      moves.push({
        from: { row: position.row, col: position.col },
        to: { row: toRow, col: toCol },
        capture: null,
      });
    }
  }

  return moves;
}