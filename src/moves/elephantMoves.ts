// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position, color: Color): Move[] {
  // Validate pos bounds
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  // Validate piece at pos
  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'elephant' || piece.color !== color) {
    return [];
  }

  const directions = [
    { dRow: -2, dCol: -2, eyeRow: pos.row - 1, eyeCol: pos.col - 1 },
    { dRow: -2, dCol: +2, eyeRow: pos.row - 1, eyeCol: pos.col + 1 },
    { dRow: +2, dCol: -2, eyeRow: pos.row + 1, eyeCol: pos.col - 1 },
    { dRow: +2, dCol: +2, eyeRow: pos.row + 1, eyeCol: pos.col + 1 },
  ];

  const moves: Move[] = [];

  for (const dir of directions) {
    const toRow = pos.row + dir.dRow;
    const toCol = pos.col + dir.dCol;
    const eyeRow = dir.eyeRow;
    const eyeCol = dir.eyeCol;

    // (a) Destination must be in bounds
    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) {
      continue;
    }

    // (b) River check
    if (color === 'red' && toRow < 5) {
      continue;
    }
    if (color === 'black' && toRow > 4) {
      continue;
    }

    // (c) Eye square must be in bounds; if out of bounds, exclude candidate entirely
    if (eyeRow < 0 || eyeRow > 9 || eyeCol < 0 || eyeCol > 8) {
      continue;
    }

    // Eye square must be empty
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // (d) Destination must be empty or contain an enemy piece
    const destPiece = board[toRow][toCol];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}