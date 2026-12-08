// bloom-deps:
import { BoardState, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKingBasicMoves(board: BoardState, pos: Position, color: Color): Move[] {
  if (board === null || board === undefined) {
    throw new Error('board is null or undefined');
  }
  if (pos === null || pos === undefined) {
    throw new Error('pos is null or undefined');
  }
  if (!Array.isArray(board) || board.length !== 8 || board.some(row => !Array.isArray(row) || row.length !== 8)) {
    throw new Error('board dimensions are not 8×8');
  }
  if (
    typeof pos.row !== 'number' ||
    typeof pos.col !== 'number' ||
    !Number.isInteger(pos.row) ||
    !Number.isInteger(pos.col) ||
    pos.row < 0 ||
    pos.row > 7 ||
    pos.col < 0 ||
    pos.col > 7
  ) {
    throw new Error('pos.row or pos.col is not an integer in range 0–7');
  }
  if (color !== Color.White && color !== Color.Black) {
    throw new Error('color is not Color.White or Color.Black');
  }

  const directions = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 0 },
    { dr: -1, dc: 1 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 0 },
    { dr: 1, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of directions) {
    const toRow = pos.row + dr;
    const toCol = pos.col + dc;
    const toPos: Position = { row: toRow, col: toCol };

    if (!isInBounds(toPos)) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    if (targetPiece !== null && targetPiece !== undefined && targetPiece.color === color) {
      continue;
    }

    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to: toPos,
      isEnPassant: false,
      isCastling: false,
      isPromotion: false,
    };

    if (targetPiece !== null && targetPiece !== undefined) {
      move.capturedPiecePos = toPos;
    }

    moves.push(move);
  }

  return moves;
}