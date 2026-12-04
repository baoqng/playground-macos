// bloom-deps:
import {
  Board,
  Piece,
  PieceColor,
  PieceType,
  Position,
  BOARD_SIZE,
  WHITE_PAWN_DIRECTION,
  BLACK_PAWN_DIRECTION,
} from './types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

export function findKingPosition(board: Board, color: PieceColor): Position {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }

  for (let row = 0; row < BOARD_SIZE; row++) {
    if (!Array.isArray(board[row])) continue;
    for (let col = 0; col < BOARD_SIZE; col++) {
      const piece = board[row][col];
      if (
        piece !== null &&
        typeof piece === 'object' &&
        piece.type === 'king' &&
        piece.color === color
      ) {
        return { row, col };
      }
    }
  }

  throw new Error(`King of color "${color}" not found on board`);
}

export function isSquareAttacked(
  board: Board,
  square: Position,
  byColor: PieceColor
): boolean {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (square === null || typeof square !== 'object') {
    throw new TypeError('square must be a Position object');
  }
  if (byColor !== 'white' && byColor !== 'black') {
    throw new TypeError('byColor must be "white" or "black"');
  }

  const { row, col } = square;

  // Check pawn attacks
  // CONVENTION: row 0 = Black back rank, row 7 = White back rank
  // White pawns move in direction -1 (upward, decreasing row)
  // Black pawns move in direction +1 (downward, increasing row)
  // A white pawn at (r, c) attacks (r-1, c-1) and (r-1, c+1)
  // So to find white pawns attacking (row, col), look at row+1 (source row for white pawn attacks)
  // A black pawn at (r, c) attacks (r+1, c-1) and (r+1, c+1)
  // So to find black pawns attacking (row, col), look at row-1 (source row for black pawn attacks)

  if (byColor === 'white') {
    // White pawns attack upward (direction = -1), so source row is row+1
    const pawnSourceRow = row + 1;
    if (isInBounds(pawnSourceRow, col - 1)) {
      const piece = board[pawnSourceRow][col - 1];
      if (
        piece !== null &&
        typeof piece === 'object' &&
        piece.type === 'pawn' &&
        piece.color === 'white'
      ) {
        return true;
      }
    }
    if (isInBounds(pawnSourceRow, col + 1)) {
      const piece = board[pawnSourceRow][col + 1];
      if (
        piece !== null &&
        typeof piece === 'object' &&
        piece.type === 'pawn' &&
        piece.color === 'white'
      ) {
        return true;
      }
    }
  } else {
    // Black pawns attack downward (direction = +1), so source row is row-1
    const pawnSourceRow = row - 1;
    if (isInBounds(pawnSourceRow, col - 1)) {
      const piece = board[pawnSourceRow][col - 1];
      if (
        piece !== null &&
        typeof piece === 'object' &&
        piece.type === 'pawn' &&
        piece.color === 'black'
      ) {
        return true;
      }
    }
    if (isInBounds(pawnSourceRow, col + 1)) {
      const piece = board[pawnSourceRow][col + 1];
      if (
        piece !== null &&
        typeof piece === 'object' &&
        piece.type === 'pawn' &&
        piece.color === 'black'
      ) {
        return true;
      }
    }
  }

  // Check knight attacks
  const knightMoves: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];
  for (const [dr, dc] of knightMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board[r][c];
      if (
        piece !== null &&
        typeof piece === 'object' &&
        piece.type === 'knight' &&
        piece.color === byColor
      ) {
        return true;
      }
    }
  }

  // Check rook/queen attacks (horizontal and vertical)
  const rookDirections: [number, number][] = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
  ];
  for (const [dr, dc] of rookDirections) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && typeof piece === 'object') {
        if (piece.color === byColor && (piece.type === 'rook' || piece.type === 'queen')) {
          return true;
        }
        break; // Blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  // Check bishop/queen attacks (diagonals)
  const bishopDirections: [number, number][] = [
    [-1, -1], [-1, 1], [1, -1], [1, 1],
  ];
  for (const [dr, dc] of bishopDirections) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && typeof piece === 'object') {
        if (piece.color === byColor && (piece.type === 'bishop' || piece.type === 'queen')) {
          return true;
        }
        break; // Blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks (adjacent squares)
  const kingMoves: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board[r][c];
      if (
        piece !== null &&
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

export function isKingInCheck(board: Board, color: PieceColor): boolean {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }

  let kingPosition: Position;
  try {
    kingPosition = findKingPosition(board, color);
  } catch (err) {
    // King not found after simulated move — return false per contract
    return false;
  }

  const opponentColor: PieceColor = color === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, kingPosition, opponentColor);
}