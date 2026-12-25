// bloom-deps:
import { Board, Move } from '../types';

const PIECE_ABBR: Record<string, string> = {
  general: 'G',
  advisor: 'A',
  elephant: 'E',
  horse: 'H',
  chariot: 'R',
  cannon: 'C',
  soldier: 'S',
};

export function formatMoveNotation(board: Board, move: Move): string {
  const fromPiece = board[move.from.row][move.from.col];
  if (fromPiece === null) {
    return '';
  }

  const abbr = PIECE_ABBR[fromPiece.type];
  const fromCoord = `${move.from.col},${move.from.row}`;
  const toCoord = `${move.to.col},${move.to.row}`;

  const toPiece = board[move.to.row][move.to.col];
  const isCapture = toPiece !== null && toPiece.color !== fromPiece.color;

  if (isCapture) {
    return `${abbr} ${fromCoord}x${toCoord}`;
  } else {
    return `${abbr} ${fromCoord} → ${toCoord}`;
  }
}