// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getKingBasicMoves(board: (Piece | null)[][], position: Position): Move[] {
  // Validate board is 8x8
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('Board must be an 8x8 array');
  }
  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 8) {
      throw new Error('Board must be an 8x8 array');
    }
  }

  // Validate position is in bounds
  if (
    position.row < 0 || position.row > 7 ||
    position.col < 0 || position.col > 7
  ) {
    throw new Error('Position is out of bounds');
  }

  // Validate piece at position
  const piece = board[position.row][position.col];
  if (piece === null || piece === undefined) {
    throw new Error('No piece at the given position');
  }
  if (piece.type !== 'king') {
    throw new Error('Piece at position is not a king');
  }

  const kingColor = piece.color;

  // All 8 directions a king can move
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

  const moves: Move[] = [];

  for (const { rowDelta, colDelta } of directions) {
    const toRow = position.row + rowDelta;
    const toCol = position.col + colDelta;

    // Check bounds
    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    // Skip squares occupied by friendly pieces
    if (targetPiece !== null && targetPiece !== undefined && targetPiece.color === kingColor) {
      continue;
    }

    moves.push({
      from: { row: position.row, col: position.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}