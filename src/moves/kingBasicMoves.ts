// bloom-deps:
import { BoardState, Square, Move, Color, Piece } from '../types';

export function getKingBasicMoves(board: BoardState, pos: Square, color: Color): Move[] {
  // Input validation
  if (board === null || board === undefined) {
    throw new Error('board must not be null or undefined');
  }
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('board must be an 8×8 array');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('board must be an 8×8 array');
    }
  }

  if (pos === null || pos === undefined) {
    throw new Error('pos must not be null or undefined');
  }
  if (
    typeof pos.row !== 'number' ||
    typeof pos.col !== 'number' ||
    pos.row < 0 ||
    pos.row > 7 ||
    pos.col < 0 ||
    pos.col > 7
  ) {
    throw new Error('pos.row and pos.col must be in [0, 7]');
  }

  if (color === null || color === undefined || (color !== 'white' && color !== 'black')) {
    throw new Error("color must be 'white' or 'black'");
  }

  const piece = board[pos.row][pos.col];
  if (piece === null || piece === undefined) {
    throw new Error('board[pos.row][pos.col] must be a Piece with type === "king"');
  }
  if (piece.type !== 'king') {
    throw new Error('board[pos.row][pos.col] must be a Piece with type === "king"');
  }
  if (piece.color !== color) {
    throw new Error('board[pos.row][pos.col].color must match the color parameter');
  }

  const directions: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    const toRow = pos.row + dr;
    const toCol = pos.col + dc;

    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      continue;
    }

    const targetSquare = board[toRow][toCol];

    // Skip squares occupied by friendly pieces
    if (targetSquare !== null && targetSquare !== undefined && targetSquare.color === color) {
      continue;
    }

    const to: Square = { row: toRow, col: toCol };
    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to,
    };

    // Set capturedPiece if there's an enemy piece on the target square
    if (targetSquare !== null && targetSquare !== undefined && targetSquare.color !== color) {
      move.capturedPiece = targetSquare as Piece;
    }

    moves.push(move);
  }

  return moves;
}