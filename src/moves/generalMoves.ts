// bloom-deps:
import { BoardType, Position, Color, Move } from '../types';

export function getGeneralMoves(board: BoardType, pos: Position, color: Color): Move[] {
  if (pos == null || pos === undefined) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null || piece === undefined) {
    return [];
  }

  if (piece.type !== 'general') {
    return [];
  }

  if (piece.color !== color) {
    return [];
  }

  const palaceRowMin = color === 'black' ? 0 : 7;
  const palaceRowMax = color === 'black' ? 2 : 9;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const directions = [
    { rowDelta: -1, colDelta: 0 },
    { rowDelta: 1, colDelta: 0 },
    { rowDelta: 0, colDelta: -1 },
    { rowDelta: 0, colDelta: 1 },
  ];

  const moves: Move[] = [];

  for (const { rowDelta, colDelta } of directions) {
    const toRow = pos.row + rowDelta;
    const toCol = pos.col + colDelta;

    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) {
      continue;
    }

    if (toRow < palaceRowMin || toRow > palaceRowMax || toCol < palaceColMin || toCol > palaceColMax) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    if (targetPiece !== null && targetPiece !== undefined && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: pos,
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}