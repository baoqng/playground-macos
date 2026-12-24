import { Board, Position, Color, Move } from '../types';
import { RED_PALACE, BLACK_PALACE } from '../types';

export function getAdvisorMoves(board: Board, pos: Position | null, color: Color): Move[] {
  if (!board) return [];
  if (!pos) return [];
  if (color !== 'red' && color !== 'black') return [];

  const piece = board[pos.row][pos.col];
  if (!piece) return [];
  if (piece.type !== 'advisor') return [];
  if (piece.color !== color) return [];

  // Define palace boundaries directly based on standard Xiangqi rules
  // Red palace: rows 7-9, cols 3-5
  // Black palace: rows 0-2, cols 3-5
  let palaceMinRow: number;
  let palaceMaxRow: number;
  let palaceMinCol: number;
  let palaceMaxCol: number;

  if (color === 'red') {
    palaceMinRow = 7;
    palaceMaxRow = 9;
    palaceMinCol = 3;
    palaceMaxCol = 5;
  } else {
    palaceMinRow = 0;
    palaceMaxRow = 2;
    palaceMinCol = 3;
    palaceMaxCol = 5;
  }

  // Also try to use imported palace constants if they have the right shape
  const importedPalace = color === 'red' ? RED_PALACE : BLACK_PALACE;
  if (importedPalace && typeof importedPalace === 'object') {
    if ('minRow' in importedPalace && 'maxRow' in importedPalace && 'minCol' in importedPalace && 'maxCol' in importedPalace) {
      palaceMinRow = (importedPalace as any).minRow;
      palaceMaxRow = (importedPalace as any).maxRow;
      palaceMinCol = (importedPalace as any).minCol;
      palaceMaxCol = (importedPalace as any).maxCol;
    } else if ('rowMin' in importedPalace && 'rowMax' in importedPalace && 'colMin' in importedPalace && 'colMax' in importedPalace) {
      palaceMinRow = (importedPalace as any).rowMin;
      palaceMaxRow = (importedPalace as any).rowMax;
      palaceMinCol = (importedPalace as any).colMin;
      palaceMaxCol = (importedPalace as any).colMax;
    }
  }

  // The advisor can only occupy the 5 diagonal points within the palace.
  // These form an X pattern: center + 4 corners.
  const validPositions: Position[] = [
    { row: palaceMinRow, col: palaceMinCol },
    { row: palaceMinRow, col: palaceMaxCol },
    { row: Math.floor((palaceMinRow + palaceMaxRow) / 2), col: Math.floor((palaceMinCol + palaceMaxCol) / 2) },
    { row: palaceMaxRow, col: palaceMinCol },
    { row: palaceMaxRow, col: palaceMaxCol },
  ];

  const deltas = [
    { dR: -1, dC: -1 },
    { dR: -1, dC: +1 },
    { dR: +1, dC: -1 },
    { dR: +1, dC: +1 },
  ];

  const moves: Move[] = [];

  for (const { dR, dC } of deltas) {
    const toRow = pos.row + dR;
    const toCol = pos.col + dC;

    // Check board bounds first
    if (toRow < 0 || toRow >= board.length) continue;
    if (toCol < 0 || toCol >= board[0].length) continue;

    // Check palace bounds
    if (toRow < palaceMinRow || toRow > palaceMaxRow) continue;
    if (toCol < palaceMinCol || toCol > palaceMaxCol) continue;

    // Check that the target is one of the valid advisor positions
    const isValid = validPositions.some(vp => vp.row === toRow && vp.col === toCol);
    if (!isValid) continue;

    const target = board[toRow][toCol];
    if (target && target.color === color) continue;

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}