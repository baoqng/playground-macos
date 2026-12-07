// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getKnightMoves(board: (Piece | null)[][], position: Position): Move[] {
  // Validate board structure
  if (!Array.isArray(board)) {
    throw new TypeError('board must be an 8x8 2D array');
  }
  if (board.length !== 8) {
    throw new TypeError('board must be an 8x8 2D array');
  }
  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 8) {
      throw new TypeError('board must be an 8x8 2D array');
    }
  }

  // Validate position
  if (
    position === null ||
    position === undefined ||
    typeof position !== 'object' ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must be a valid Position object with numeric row and col');
  }

  if (position.row < 0 || position.row > 7 || position.col < 0 || position.col > 7) {
    throw new RangeError('position.row and position.col must be within [0, 7]');
  }

  // Validate piece at position
  const piece = board[position.row][position.col];
  if (piece === null || piece === undefined) {
    throw new Error('No piece found at the given position');
  }
  if (piece.type !== 'knight') {
    throw new Error('Piece at the given position is not a knight');
  }
  if (!piece.color || (piece.color !== 'white' && piece.color !== 'black')) {
    throw new Error('Knight piece has an invalid or missing color property');
  }

  const knightColor = piece.color;
  const moves: Move[] = [];

  const offsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];

  for (const [rowOffset, colOffset] of offsets) {
    const toRow = position.row + rowOffset;
    const toCol = position.col + colOffset;

    // Check bounds
    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    // Skip squares occupied by friendly pieces
    if (targetPiece !== null && targetPiece.color === knightColor) {
      continue;
    }

    moves.push({
      from: { row: position.row, col: position.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}