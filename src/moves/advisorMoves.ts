// bloom-deps:
import { Board, Position, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const offsets: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

  const candidates = offsets.map(([dr, dc]) => ({
    row: pos.row + dr,
    col: pos.col + dc
  }));

  const moves: Move[] = [];

  for (const target of candidates) {
    if (
      target.row < palaceRowMin || target.row > palaceRowMax ||
      target.col < palaceColMin || target.col > palaceColMax
    ) {
      continue;
    }

    const targetPiece = board[target.row][target.col];

    if (targetPiece === null || targetPiece.color !== color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: target.row, col: target.col }
      });
    }
  }

  return moves;
}