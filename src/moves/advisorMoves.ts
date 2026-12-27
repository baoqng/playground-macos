// bloom-deps:
import { Move, Position, Piece } from '../types';

export function getAdvisorMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];
  if (piece === null || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'black' ? 0 : 7;
  const palaceRowMax = color === 'black' ? 2 : 9;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const diagonals = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of diagonals) {
    const targetRow = row + dr;
    const targetCol = col + dc;

    if (
      targetRow < palaceRowMin ||
      targetRow > palaceRowMax ||
      targetCol < palaceColMin ||
      targetCol > palaceColMax
    ) {
      continue;
    }

    const targetPiece = board[targetRow][targetCol];

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}