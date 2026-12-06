// bloom-deps:
import { BoardState, Square, Move, Color } from '../types';

export function getKnightMoves(board: BoardState, pos: Square, color: Color): Move[] {
  // Input validation
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('board must be an 8x8 array');
  }
  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 8) {
      throw new Error('board must be an 8x8 array');
    }
  }

  if (
    typeof pos !== 'object' ||
    pos === null ||
    typeof pos.row !== 'number' ||
    typeof pos.col !== 'number'
  ) {
    throw new TypeError('pos must be an object with numeric row and col');
  }

  if (
    !Number.isInteger(pos.row) ||
    !Number.isInteger(pos.col) ||
    pos.row < 0 ||
    pos.row > 7 ||
    pos.col < 0 ||
    pos.col > 7
  ) {
    throw new Error('pos.row and pos.col must be integers in range [0, 7]');
  }

  if (color !== 'white' && color !== 'black') {
    throw new Error("color must be 'white' or 'black'");
  }

  const piece = board[pos.row][pos.col];

  if (piece === null || piece === undefined) {
    throw new Error('board[pos.row][pos.col] is null or undefined; expected a knight');
  }

  if (piece.type !== 'knight') {
    throw new Error(`board[pos.row][pos.col] is not a knight; found '${piece.type}'`);
  }

  if (piece.color !== color) {
    throw new Error(
      `board[pos.row][pos.col].color ('${piece.color}') does not match color parameter ('${color}')`
    );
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
    const toRow = pos.row + rowOffset;
    const toCol = pos.col + colOffset;

    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    // Skip squares occupied by friendly pieces
    if (targetPiece !== null && targetPiece !== undefined && targetPiece.color === color) {
      continue;
    }

    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to: { row: toRow, col: toCol },
    };

    // Set capturedPiece if targeting an enemy piece
    if (targetPiece !== null && targetPiece !== undefined && targetPiece.color !== color) {
      move.capturedPiece = targetPiece;
    }

    moves.push(move);
  }

  return moves;
}