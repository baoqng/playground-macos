// bloom-deps:
import { BoardState, Piece, PieceType, Color } from '../types';

const VALID_PIECE_TYPES: PieceType[] = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
const VALID_COLORS: Color[] = ['white', 'black'];

function validateBoard(board: BoardState): void {
  if (board === null || board === undefined) {
    throw new Error('Board must not be null or undefined');
  }

  if (!Array.isArray(board)) {
    throw new TypeError('Board must be an 8x8 array');
  }

  if (board.length !== 8) {
    throw new Error('Board must have exactly 8 rows');
  }

  for (let row = 0; row < 8; row++) {
    if (!Array.isArray(board[row])) {
      throw new TypeError(`Board row ${row} must be an array`);
    }
    if (board[row].length !== 8) {
      throw new Error(`Board row ${row} must have exactly 8 columns`);
    }

    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece !== undefined) {
        if (typeof piece !== 'object') {
          throw new TypeError(`Square (${row}, ${col}) contains an invalid piece`);
        }
        if (!VALID_PIECE_TYPES.includes(piece.type)) {
          throw new Error(`Square (${row}, ${col}) contains a piece with invalid type: ${piece.type}`);
        }
        if (!VALID_COLORS.includes(piece.color)) {
          throw new Error(`Square (${row}, ${col}) contains a piece with invalid color: ${piece.color}`);
        }
      }
    }
  }

  let whiteKings = 0;
  let blackKings = 0;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.type === 'king') {
        if (piece.color === 'white') {
          whiteKings++;
        } else {
          blackKings++;
        }
      }
    }
  }

  if (whiteKings !== 1) {
    throw new Error(`Board must contain exactly one white king, found: ${whiteKings}`);
  }

  if (blackKings !== 1) {
    throw new Error(`Board must contain exactly one black king, found: ${blackKings}`);
  }
}

function getSquareColor(row: number, col: number): 'light' | 'dark' {
  // row 0, col 0 is a1 equivalent in screen coords (top-left = rank 8, file a)
  // A square is light if (row + col) is even in standard chess convention
  return (row + col) % 2 === 0 ? 'light' : 'dark';
}

interface PieceInventory {
  kings: number;
  queens: number;
  rooks: number;
  bishops: Array<{ row: number; col: number }>;
  knights: number;
  pawns: number;
}

function getPieceInventory(board: BoardState, color: Color): PieceInventory {
  const inventory: PieceInventory = {
    kings: 0,
    queens: 0,
    rooks: 0,
    bishops: [],
    knights: 0,
    pawns: 0,
  };

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.color === color) {
        switch (piece.type) {
          case 'king':
            inventory.kings++;
            break;
          case 'queen':
            inventory.queens++;
            break;
          case 'rook':
            inventory.rooks++;
            break;
          case 'bishop':
            inventory.bishops.push({ row, col });
            break;
          case 'knight':
            inventory.knights++;
            break;
          case 'pawn':
            inventory.pawns++;
            break;
        }
      }
    }
  }

  return inventory;
}

function isKingOnly(inventory: PieceInventory): boolean {
  return (
    inventory.queens === 0 &&
    inventory.rooks === 0 &&
    inventory.bishops.length === 0 &&
    inventory.knights === 0 &&
    inventory.pawns === 0
  );
}

function isKingAndSingleBishop(inventory: PieceInventory): boolean {
  return (
    inventory.queens === 0 &&
    inventory.rooks === 0 &&
    inventory.bishops.length === 1 &&
    inventory.knights === 0 &&
    inventory.pawns === 0
  );
}

function isKingAndSingleKnight(inventory: PieceInventory): boolean {
  return (
    inventory.queens === 0 &&
    inventory.rooks === 0 &&
    inventory.bishops.length === 0 &&
    inventory.knights === 1 &&
    inventory.pawns === 0
  );
}

export function isInsufficientMaterial(board: BoardState): boolean {
  validateBoard(board);

  const whiteInventory = getPieceInventory(board, 'white');
  const blackInventory = getPieceInventory(board, 'black');

  // K vs K
  if (isKingOnly(whiteInventory) && isKingOnly(blackInventory)) {
    return true;
  }

  // K+B vs K
  if (isKingAndSingleBishop(whiteInventory) && isKingOnly(blackInventory)) {
    return true;
  }

  // K vs K+B
  if (isKingOnly(whiteInventory) && isKingAndSingleBishop(blackInventory)) {
    return true;
  }

  // K+N vs K
  if (isKingAndSingleKnight(whiteInventory) && isKingOnly(blackInventory)) {
    return true;
  }

  // K vs K+N
  if (isKingOnly(whiteInventory) && isKingAndSingleKnight(blackInventory)) {
    return true;
  }

  // K+B vs K+B — only insufficient if both bishops are on the same color square
  if (isKingAndSingleBishop(whiteInventory) && isKingAndSingleBishop(blackInventory)) {
    const whiteBishop = whiteInventory.bishops[0];
    const blackBishop = blackInventory.bishops[0];

    if (whiteBishop && blackBishop) {
      const whiteBishopSquareColor = getSquareColor(whiteBishop.row, whiteBishop.col);
      const blackBishopSquareColor = getSquareColor(blackBishop.row, blackBishop.col);

      if (whiteBishopSquareColor === blackBishopSquareColor) {
        return true;
      }
    }
  }

  return false;
}