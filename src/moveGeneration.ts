// bloom-deps:
import { Color, Piece, PieceType, Position } from './types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function isSameColor(piece1: Piece, piece2: Piece): boolean {
  return piece1.color === piece2.color;
}

export function getPawnMoves(
  board: (Piece | null)[][],
  position: Position,
  piece: Piece
): Position[] {
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const { row, col } = position;
  const moves: Position[] = [];

  // CONVENTION: row 0 = Black back rank, row 7 = White back rank
  // White pawns move from row 6 toward row 0 (direction = -1)
  // Black pawns move from row 1 toward row 7 (direction = +1)
  const direction = piece.color === Color.White ? -1 : 1;
  const startRow = piece.color === Color.White ? 6 : 1;

  // Single step forward
  const oneStep = row + direction;
  if (isInBounds(oneStep, col) && board[oneStep][col] === null) {
    moves.push({ row: oneStep, col });

    // Double step from starting row
    const twoStep = row + direction * 2;
    if (row === startRow && isInBounds(twoStep, col) && board[twoStep][col] === null) {
      moves.push({ row: twoStep, col });
    }
  }

  // Diagonal captures
  for (const colOffset of [-1, 1]) {
    const captureCol = col + colOffset;
    const captureRow = oneStep;
    if (isInBounds(captureRow, captureCol)) {
      const target = board[captureRow][captureCol];
      if (target !== null && typeof target === 'object' && !isSameColor(piece, target)) {
        moves.push({ row: captureRow, col: captureCol });
      }
    }
  }

  return moves;
}

export function getKnightMoves(
  board: (Piece | null)[][],
  position: Position,
  piece: Piece
): Position[] {
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const { row, col } = position;
  const moves: Position[] = [];

  const offsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1]
  ];

  for (const [dr, dc] of offsets) {
    const newRow = row + dr;
    const newCol = col + dc;
    if (!isInBounds(newRow, newCol)) continue;
    const target = board[newRow][newCol];
    if (target !== null && typeof target === 'object' && isSameColor(piece, target)) continue;
    moves.push({ row: newRow, col: newCol });
  }

  return moves;
}

export function getBishopMoves(
  board: (Piece | null)[][],
  position: Position,
  piece: Piece
): Position[] {
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const { row, col } = position;
  const moves: Position[] = [];

  const directions: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

  for (const [dr, dc] of directions) {
    let newRow = row + dr;
    let newCol = col + dc;

    while (isInBounds(newRow, newCol)) {
      const target = board[newRow][newCol];
      if (target !== null && typeof target === 'object') {
        if (!isSameColor(piece, target)) {
          moves.push({ row: newRow, col: newCol });
        }
        break;
      }
      moves.push({ row: newRow, col: newCol });
      newRow += dr;
      newCol += dc;
    }
  }

  return moves;
}

export function getRookMoves(
  board: (Piece | null)[][],
  position: Position,
  piece: Piece
): Position[] {
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const { row, col } = position;
  const moves: Position[] = [];

  const directions: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  for (const [dr, dc] of directions) {
    let newRow = row + dr;
    let newCol = col + dc;

    while (isInBounds(newRow, newCol)) {
      const target = board[newRow][newCol];
      if (target !== null && typeof target === 'object') {
        if (!isSameColor(piece, target)) {
          moves.push({ row: newRow, col: newCol });
        }
        break;
      }
      moves.push({ row: newRow, col: newCol });
      newRow += dr;
      newCol += dc;
    }
  }

  return moves;
}

export function getQueenMoves(
  board: (Piece | null)[][],
  position: Position,
  piece: Piece
): Position[] {
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const rookMoves = getRookMoves(board, position, piece);
  const bishopMoves = getBishopMoves(board, position, piece);
  return [...rookMoves, ...bishopMoves];
}

export function getKingMoves(
  board: (Piece | null)[][],
  position: Position,
  piece: Piece
): Position[] {
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const { row, col } = position;
  const moves: Position[] = [];

  const offsets: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];

  for (const [dr, dc] of offsets) {
    const newRow = row + dr;
    const newCol = col + dc;
    if (!isInBounds(newRow, newCol)) continue;
    const target = board[newRow][newCol];
    if (target !== null && typeof target === 'object' && isSameColor(piece, target)) continue;
    moves.push({ row: newRow, col: newCol });
  }

  return moves;
}

export function getPseudoLegalMoves(
  board: (Piece | null)[][],
  position: Position,
  piece: Piece
): Position[] {
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  switch (piece.type) {
    case PieceType.Pawn:
      return getPawnMoves(board, position, piece);
    case PieceType.Knight:
      return getKnightMoves(board, position, piece);
    case PieceType.Bishop:
      return getBishopMoves(board, position, piece);
    case PieceType.Rook:
      return getRookMoves(board, position, piece);
    case PieceType.Queen:
      return getQueenMoves(board, position, piece);
    case PieceType.King:
      return getKingMoves(board, position, piece);
    default:
      return [];
  }
}