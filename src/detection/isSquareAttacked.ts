// bloom-deps:
import { BoardState, Square, Color } from '../types';

export function isSquareAttacked(board: BoardState, pos: Square, byColor: Color): boolean {
  // Input validation
  if (!Array.isArray(board)) {
    throw new Error('board must be an 8×8 2D array');
  }
  if (board.length !== 8) {
    throw new Error('board must be an 8×8 2D array');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('board must be an 8×8 2D array');
    }
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (cell !== null && (typeof cell !== 'object' || !('type' in cell) || !('color' in cell))) {
        throw new Error('board contains elements other than Piece objects or null');
      }
    }
  }

  if (pos === null || pos === undefined || typeof pos !== 'object') {
    throw new Error('pos must be a valid Square with row and col in [0, 7]');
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

  if (byColor !== 'white' && byColor !== 'black') {
    throw new Error('byColor must be "white" or "black"');
  }

  const { row, col } = pos;

  const inBounds = (r: number, c: number): boolean => r >= 0 && r <= 7 && c >= 0 && c <= 7;

  const getPiece = (r: number, c: number) => {
    if (!inBounds(r, c)) return undefined;
    return board[r][c];
  };

  // Check pawn attacks
  // White pawns attack diagonally upward (decreasing row index)
  // Black pawns attack diagonally downward (increasing row index)
  if (byColor === 'white') {
    // White pawn would be at row+1 (one row below the target, attacking upward)
    const pawnRow = row + 1;
    for (const dc of [-1, 1]) {
      const pawnCol = col + dc;
      const piece = getPiece(pawnRow, pawnCol);
      if (piece && piece.type === 'pawn' && piece.color === 'white') {
        return true;
      }
    }
  } else {
    // Black pawn would be at row-1 (one row above the target, attacking downward)
    const pawnRow = row - 1;
    for (const dc of [-1, 1]) {
      const pawnCol = col + dc;
      const piece = getPiece(pawnRow, pawnCol);
      if (piece && piece.type === 'pawn' && piece.color === 'black') {
        return true;
      }
    }
  }

  // Check knight attacks
  const knightMoves = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];
  for (const [dr, dc] of knightMoves) {
    const piece = getPiece(row + dr, col + dc);
    if (piece && piece.type === 'knight' && piece.color === byColor) {
      return true;
    }
  }

  // Check bishop/queen attacks (diagonals)
  const diagonalDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null) {
        if (piece.color === byColor && (piece.type === 'bishop' || piece.type === 'queen')) {
          return true;
        }
        break; // Blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  // Check rook/queen attacks (ranks and files)
  const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null) {
        if (piece.color === byColor && (piece.type === 'rook' || piece.type === 'queen')) {
          return true;
        }
        break; // Blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks (adjacent squares)
  const kingMoves = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingMoves) {
    const piece = getPiece(row + dr, col + dc);
    if (piece && piece.type === 'king' && piece.color === byColor) {
      return true;
    }
  }

  return false;
}