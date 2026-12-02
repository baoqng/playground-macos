// bloom-deps:

import { BoardState, Position, Color, PieceType, Piece } from './types';
import { getPieceAt, isInBounds } from './board';

function validateBoard(board: BoardState): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (board.length !== 8) {
    throw new Error('board must have exactly 8 rows');
  }
  for (let r = 0; r < board.length; r++) {
    if (!Array.isArray(board[r])) {
      throw new TypeError(`board row ${r} must be an array`);
    }
    if (board[r].length !== 8) {
      throw new Error(`board row ${r} must have exactly 8 columns`);
    }
  }
}

function validateColor(color: Color): void {
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError(`color must be Color.White or Color.Black, got: ${color}`);
  }
}

function validatePosition(pos: Position): void {
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a Position object');
  }
  if (typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('pos.row and pos.col must be numbers');
  }
  if (!Number.isInteger(pos.row) || !Number.isInteger(pos.col)) {
    throw new TypeError('pos.row and pos.col must be integers');
  }
  if (pos.row < 0 || pos.row > 7 || pos.col < 0 || pos.col > 7) {
    throw new Error(`pos (${pos.row}, ${pos.col}) is out of board bounds`);
  }
}

function getOpponentColor(color: Color): Color {
  return color === Color.White ? Color.Black : Color.White;
}

function isSquareAttackedByPawn(board: BoardState, pos: Position, byColor: Color): boolean {
  const { row, col } = pos;
  // Pawns attack diagonally forward relative to their color
  // If byColor is White, white pawns move upward (row decreases in typical 0-7 indexing where row 0 is rank 8)
  // White pawns attack from row+1 (they come from below)
  // Black pawns attack from row-1 (they come from above)
  const pawnRow = byColor === Color.White ? row + 1 : row - 1;
  const pawnCols = [col - 1, col + 1];

  for (const pawnCol of pawnCols) {
    const pawnPos: Position = { row: pawnRow, col: pawnCol };
    if (!isInBounds(pawnPos)) continue;
    const piece = getPieceAt(board, pawnPos);
    if (piece !== null && piece.type === PieceType.Pawn && piece.color === byColor) {
      return true;
    }
  }
  return false;
}

function isSquareAttackedByKnight(board: BoardState, pos: Position, byColor: Color): boolean {
  const { row, col } = pos;
  const knightOffsets: Position[] = [
    { row: -2, col: -1 },
    { row: -2, col: 1 },
    { row: -1, col: -2 },
    { row: -1, col: 2 },
    { row: 1, col: -2 },
    { row: 1, col: 2 },
    { row: 2, col: -1 },
    { row: 2, col: 1 },
  ];

  for (const offset of knightOffsets) {
    const knightPos: Position = { row: row + offset.row, col: col + offset.col };
    if (!isInBounds(knightPos)) continue;
    const piece = getPieceAt(board, knightPos);
    if (piece !== null && piece.type === PieceType.Knight && piece.color === byColor) {
      return true;
    }
  }
  return false;
}

function isSquareAttackedBySlidingPiece(
  board: BoardState,
  pos: Position,
  byColor: Color,
  directions: Position[],
  targetTypes: PieceType[]
): boolean {
  const { row, col } = pos;

  for (const dir of directions) {
    let currentRow = row + dir.row;
    let currentCol = col + dir.col;

    while (isInBounds({ row: currentRow, col: currentCol })) {
      const piece = getPieceAt(board, { row: currentRow, col: currentCol });
      if (piece !== null) {
        if (piece.color === byColor && targetTypes.includes(piece.type)) {
          return true;
        }
        // Blocked by any piece
        break;
      }
      currentRow += dir.row;
      currentCol += dir.col;
    }
  }
  return false;
}

function isSquareAttackedByKing(board: BoardState, pos: Position, byColor: Color): boolean {
  const { row, col } = pos;
  const kingOffsets: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  for (const offset of kingOffsets) {
    const kingPos: Position = { row: row + offset.row, col: col + offset.col };
    if (!isInBounds(kingPos)) continue;
    const piece = getPieceAt(board, kingPos);
    if (piece !== null && piece.type === PieceType.King && piece.color === byColor) {
      return true;
    }
  }
  return false;
}

export function isSquareAttacked(board: BoardState, pos: Position, byColor: Color): boolean {
  try {
    validateBoard(board);
    validatePosition(pos);
    validateColor(byColor);

    // Check pawn attacks
    if (isSquareAttackedByPawn(board, pos, byColor)) {
      return true;
    }

    // Check knight attacks
    if (isSquareAttackedByKnight(board, pos, byColor)) {
      return true;
    }

    // Check rook/queen attacks (horizontal and vertical)
    const straightDirections: Position[] = [
      { row: -1, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 1 },
    ];
    if (
      isSquareAttackedBySlidingPiece(board, pos, byColor, straightDirections, [
        PieceType.Rook,
        PieceType.Queen,
      ])
    ) {
      return true;
    }

    // Check bishop/queen attacks (diagonal)
    const diagonalDirections: Position[] = [
      { row: -1, col: -1 },
      { row: -1, col: 1 },
      { row: 1, col: -1 },
      { row: 1, col: 1 },
    ];
    if (
      isSquareAttackedBySlidingPiece(board, pos, byColor, diagonalDirections, [
        PieceType.Bishop,
        PieceType.Queen,
      ])
    ) {
      return true;
    }

    // Check king attacks
    if (isSquareAttackedByKing(board, pos, byColor)) {
      return true;
    }

    return false;
  } catch (error) {
    if (error instanceof TypeError || error instanceof Error) {
      throw error;
    }
    throw new Error('isSquareAttacked failed', { cause: error });
  }
}

export function findKingPosition(board: BoardState, color: Color): Position {
  try {
    validateBoard(board);
    validateColor(color);

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = getPieceAt(board, { row, col });
        if (piece !== null && piece.type === PieceType.King && piece.color === color) {
          return { row, col };
        }
      }
    }

    throw new Error(`King of color "${color}" not found on the board`);
  } catch (error) {
    if (error instanceof TypeError || error instanceof Error) {
      throw error;
    }
    throw new Error('findKingPosition failed', { cause: error });
  }
}

export function isKingInCheck(board: BoardState, color: Color): boolean {
  try {
    validateBoard(board);
    validateColor(color);

    const kingPos = findKingPosition(board, color);
    const opponentColor = getOpponentColor(color);

    return isSquareAttacked(board, kingPos, opponentColor);
  } catch (error) {
    if (error instanceof TypeError || error instanceof Error) {
      throw error;
    }
    throw new Error('isKingInCheck failed', { cause: error });
  }
}