// bloom-deps:
import { Board, Position, Color } from './types';

function isValidPosition(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

export function findKingPosition(board: Board, color: Color): Position {
  if (typeof color !== 'string' || (color !== 'white' && color !== 'black')) {
    throw new TypeError('color must be "white" or "black"');
  }
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }

  for (let row = 0; row <= 7; row++) {
    for (let col = 0; col <= 7; col++) {
      const piece = board[row]?.[col];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === 'king' &&
        piece.color === color
      ) {
        return { row, col };
      }
    }
  }

  // King not found — return sentinel but callers must handle
  return { row: -1, col: -1 };
}

export function isSquareAttacked(board: Board, square: Position, byColor: Color): boolean {
  if (typeof byColor !== 'string' || (byColor !== 'white' && byColor !== 'black')) {
    throw new TypeError('byColor must be "white" or "black"');
  }
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (
    square === null ||
    square === undefined ||
    typeof square !== 'object' ||
    typeof square.row !== 'number' ||
    typeof square.col !== 'number'
  ) {
    throw new TypeError('square must be a Position object with row and col numbers');
  }

  const { row, col } = square;

  if (!isValidPosition(row, col)) {
    return false;
  }

  // Check pawn attacks
  // CONVENTION: row 0 = Black back rank, row 7 = White back rank
  // White pawns move from row 6 toward row 0 (decreasing row), attack diagonally "up" (decreasing row)
  // Black pawns move from row 1 toward row 7 (increasing row), attack diagonally "down" (increasing row)
  // isSquareAttacked asks: is `square` attacked by a pawn of `byColor`?
  // A white pawn at (row+1, col±1) attacks (row, col) — white pawn attacks from below (higher row number)
  // A black pawn at (row-1, col±1) attacks (row, col) — black pawn attacks from above (lower row number)
  if (byColor === 'white') {
    // White pawn attack source row: row+1 (white pawns sit one rank below, attacking upward)
    const pawnSourceRow = row + 1;
    if (isValidPosition(pawnSourceRow, col - 1)) {
      const piece = board[pawnSourceRow]?.[col - 1];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === 'pawn' &&
        piece.color === 'white'
      ) {
        return true;
      }
    }
    if (isValidPosition(pawnSourceRow, col + 1)) {
      const piece = board[pawnSourceRow]?.[col + 1];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === 'pawn' &&
        piece.color === 'white'
      ) {
        return true;
      }
    }
  } else {
    // Black pawn attack source row: row-1 (black pawns sit one rank above, attacking downward)
    const pawnSourceRow = row - 1;
    if (isValidPosition(pawnSourceRow, col - 1)) {
      const piece = board[pawnSourceRow]?.[col - 1];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === 'pawn' &&
        piece.color === 'black'
      ) {
        return true;
      }
    }
    if (isValidPosition(pawnSourceRow, col + 1)) {
      const piece = board[pawnSourceRow]?.[col + 1];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === 'pawn' &&
        piece.color === 'black'
      ) {
        return true;
      }
    }
  }

  // Check knight attacks
  const knightOffsets: Array<[number, number]> = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const r = row + dr;
    const c = col + dc;
    if (isValidPosition(r, c)) {
      const piece = board[r]?.[c];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === 'knight' &&
        piece.color === byColor
      ) {
        return true;
      }
    }
  }

  // Check rook / queen attacks (horizontal and vertical)
  const rookDirections: Array<[number, number]> = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
  ];
  for (const [dr, dc] of rookDirections) {
    let r = row + dr;
    let c = col + dc;
    while (isValidPosition(r, c)) {
      const piece = board[r]?.[c];
      if (piece !== null && piece !== undefined && typeof piece === 'object') {
        if (
          piece.color === byColor &&
          (piece.type === 'rook' || piece.type === 'queen')
        ) {
          return true;
        }
        // Blocked by any piece
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check bishop / queen attacks (diagonals)
  const bishopDirections: Array<[number, number]> = [
    [-1, -1], [-1, 1], [1, -1], [1, 1],
  ];
  for (const [dr, dc] of bishopDirections) {
    let r = row + dr;
    let c = col + dc;
    while (isValidPosition(r, c)) {
      const piece = board[r]?.[c];
      if (piece !== null && piece !== undefined && typeof piece === 'object') {
        if (
          piece.color === byColor &&
          (piece.type === 'bishop' || piece.type === 'queen')
        ) {
          return true;
        }
        // Blocked by any piece
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks
  const kingOffsets: Array<[number, number]> = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingOffsets) {
    const r = row + dr;
    const c = col + dc;
    if (isValidPosition(r, c)) {
      const piece = board[r]?.[c];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === 'king' &&
        piece.color === byColor
      ) {
        return true;
      }
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: Color): boolean {
  if (typeof color !== 'string' || (color !== 'white' && color !== 'black')) {
    throw new TypeError('color must be "white" or "black"');
  }
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }

  const kingPos = findKingPosition(board, color);

  // King not found — return false per requirement
  if (kingPos.row === -1 || kingPos.col === -1) {
    return false;
  }

  const opponentColor: Color = color === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, kingPos, opponentColor);
}