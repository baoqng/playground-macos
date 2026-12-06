// bloom-deps:
import { Board, Position, Color, Piece } from '../types';

function validateInputs(board: Board, position: Position, byColor: Color): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (board.length !== 8) {
    throw new Error('board must be an 8x8 2D array');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('board must be an 8x8 2D array');
    }
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (cell !== null && cell !== undefined) {
        if (typeof cell !== 'object') {
          throw new Error('board element is neither null nor a valid Piece object');
        }
        const validTypes = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
        const validColors = ['white', 'black'];
        if (!validTypes.includes((cell as Piece).type) || !validColors.includes((cell as Piece).color)) {
          throw new Error('board element is neither null nor a valid Piece object');
        }
      }
    }
  }

  if (position === null || position === undefined) {
    throw new Error('position must not be null or undefined');
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position.row and position.col must be numbers');
  }
  if (position.row < 0 || position.row > 7 || position.col < 0 || position.col > 7) {
    throw new Error('position.row and position.col must be in range [0, 7]');
  }

  if (byColor !== 'white' && byColor !== 'black') {
    throw new Error('byColor must be either "white" or "black"');
  }
}

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function isAttackedByPawn(board: Board, position: Position, byColor: Color): boolean {
  const { row, col } = position;
  // White pawns are at higher row numbers (row 7 = rank 1), they move upward (decreasing row)
  // A white pawn at (row+1, col-1) or (row+1, col+1) attacks (row, col)
  // Black pawns move downward (increasing row)
  // A black pawn at (row-1, col-1) or (row-1, col+1) attacks (row, col)
  const pawnRow = byColor === 'white' ? row + 1 : row - 1;
  for (const pawnCol of [col - 1, col + 1]) {
    if (isInBounds(pawnRow, pawnCol)) {
      const piece = board[pawnRow][pawnCol];
      if (piece !== null && piece !== undefined && piece.type === 'pawn' && piece.color === byColor) {
        return true;
      }
    }
  }
  return false;
}

function isAttackedByKnight(board: Board, position: Position, byColor: Color): boolean {
  const { row, col } = position;
  const knightMoves = [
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
      if (piece !== null && piece !== undefined && piece.type === 'knight' && piece.color === byColor) {
        return true;
      }
    }
  }
  return false;
}

function isAttackedByBishopOrQueen(board: Board, position: Position, byColor: Color): boolean {
  const { row, col } = position;
  const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && piece !== undefined) {
        if (piece.color === byColor && (piece.type === 'bishop' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }
  return false;
}

function isAttackedByRookOrQueen(board: Board, position: Position, byColor: Color): boolean {
  const { row, col } = position;
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && piece !== undefined) {
        if (piece.color === byColor && (piece.type === 'rook' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }
  return false;
}

function isAttackedByKing(board: Board, position: Position, byColor: Color): boolean {
  const { row, col } = position;
  const kingMoves = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && piece !== undefined && piece.type === 'king' && piece.color === byColor) {
        return true;
      }
    }
  }
  return false;
}

export function isSquareAttacked(board: Board, position: Position, byColor: Color): boolean {
  validateInputs(board, position, byColor);

  if (isAttackedByPawn(board, position, byColor)) return true;
  if (isAttackedByKnight(board, position, byColor)) return true;
  if (isAttackedByBishopOrQueen(board, position, byColor)) return true;
  if (isAttackedByRookOrQueen(board, position, byColor)) return true;
  if (isAttackedByKing(board, position, byColor)) return true;

  return false;
}