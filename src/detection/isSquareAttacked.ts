// bloom-deps:
import { Piece, Position, Color } from '../types';

export function isSquareAttacked(
  board: (Piece | null)[][],
  position: Position,
  byColor: Color
): boolean {
  // Validate board
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('Board must be an 8x8 array');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('Board must be an 8x8 array');
    }
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (cell !== null) {
        if (
          typeof cell !== 'object' ||
          !('type' in cell) ||
          !('color' in cell)
        ) {
          throw new Error('Board elements must be Piece objects or null');
        }
      }
    }
  }

  // Validate position
  if (
    typeof position.row !== 'number' ||
    typeof position.col !== 'number' ||
    position.row < 0 ||
    position.row > 7 ||
    position.col < 0 ||
    position.col > 7
  ) {
    throw new Error('Position row and col must be in range [0, 7]');
  }

  // Validate byColor
  if (byColor !== 'white' && byColor !== 'black') {
    throw new Error('byColor must be either "white" or "black"');
  }

  const { row, col } = position;

  const inBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 7 && c >= 0 && c <= 7;

  // Check pawn attacks
  // Convention: row 0 = Black back rank, row 7 = White back rank
  // White pawns move from row 7 toward row 0 (decreasing row), capture diagonally "up" (decreasing row)
  // Black pawns move from row 0 toward row 7 (increasing row), capture diagonally "down" (increasing row)
  if (byColor === 'white') {
    // White pawns attack diagonally forward (from white's perspective: toward lower row numbers)
    // A white pawn at (row+1, col-1) or (row+1, col+1) would attack (row, col)
    const pawnRow = row + 1;
    for (const pawnCol of [col - 1, col + 1]) {
      if (inBounds(pawnRow, pawnCol)) {
        const piece = board[pawnRow][pawnCol];
        if (piece !== null && piece.type === 'pawn' && piece.color === 'white') {
          return true;
        }
      }
    }
  } else {
    // Black pawns attack diagonally forward (from black's perspective: toward higher row numbers)
    // A black pawn at (row-1, col-1) or (row-1, col+1) would attack (row, col)
    const pawnRow = row - 1;
    for (const pawnCol of [col - 1, col + 1]) {
      if (inBounds(pawnRow, pawnCol)) {
        const piece = board[pawnRow][pawnCol];
        if (piece !== null && piece.type === 'pawn' && piece.color === 'black') {
          return true;
        }
      }
    }
  }

  // Check knight attacks
  const knightMoves = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2], [1, 2],
    [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightMoves) {
    const nr = row + dr;
    const nc = col + dc;
    if (inBounds(nr, nc)) {
      const piece = board[nr][nc];
      if (piece !== null && piece.type === 'knight' && piece.color === byColor) {
        return true;
      }
    }
  }

  // Check sliding pieces: bishop (diagonals), rook (ranks/files), queen (both)
  const diagonalDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  // Bishop and Queen on diagonals
  for (const [dr, dc] of diagonalDirs) {
    let nr = row + dr;
    let nc = col + dc;
    while (inBounds(nr, nc)) {
      const piece = board[nr][nc];
      if (piece !== null) {
        if (
          piece.color === byColor &&
          (piece.type === 'bishop' || piece.type === 'queen')
        ) {
          return true;
        }
        break; // Blocked by any piece
      }
      nr += dr;
      nc += dc;
    }
  }

  // Rook and Queen on straights
  for (const [dr, dc] of straightDirs) {
    let nr = row + dr;
    let nc = col + dc;
    while (inBounds(nr, nc)) {
      const piece = board[nr][nc];
      if (piece !== null) {
        if (
          piece.color === byColor &&
          (piece.type === 'rook' || piece.type === 'queen')
        ) {
          return true;
        }
        break; // Blocked by any piece
      }
      nr += dr;
      nc += dc;
    }
  }

  // Check king attacks
  const kingMoves = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingMoves) {
    const nr = row + dr;
    const nc = col + dc;
    if (inBounds(nr, nc)) {
      const piece = board[nr][nc];
      if (piece !== null && piece.type === 'king' && piece.color === byColor) {
        return true;
      }
    }
  }

  return false;
}