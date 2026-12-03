// bloom-deps:
import { Board, Position, Piece } from './types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function getPawnMoves(board: Board, position: Position, piece: Piece): Position[] {
  const moves: Position[] = [];
  const { row, col } = position;

  // White pawns move up (decreasing row), Black pawns move down (increasing row)
  // row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  const direction = piece.color === 'white' ? -1 : 1;
  const startRow = piece.color === 'white' ? 6 : 1;

  // Single push
  const singlePushRow = row + direction;
  if (isInBounds(singlePushRow, col) && board[singlePushRow][col] === null) {
    moves.push({ row: singlePushRow, col });

    // Double push from start row
    const doublePushRow = row + 2 * direction;
    if (row === startRow && isInBounds(doublePushRow, col) && board[doublePushRow][col] === null) {
      moves.push({ row: doublePushRow, col });
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    if (isInBounds(singlePushRow, captureCol)) {
      const target = board[singlePushRow][captureCol];
      if (target !== null && target.color !== piece.color) {
        moves.push({ row: singlePushRow, col: captureCol });
      }
    }
  }

  return moves;
}

function getKnightMoves(board: Board, position: Position, piece: Piece): Position[] {
  const moves: Position[] = [];
  const { row, col } = position;

  const offsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];

  for (const [dr, dc] of offsets) {
    const newRow = row + dr;
    const newCol = col + dc;
    if (isInBounds(newRow, newCol)) {
      const target = board[newRow][newCol];
      if (target === null || target.color !== piece.color) {
        moves.push({ row: newRow, col: newCol });
      }
    }
  }

  return moves;
}

function getSlidingMoves(board: Board, position: Position, piece: Piece, directions: [number, number][]): Position[] {
  const moves: Position[] = [];
  const { row, col } = position;

  for (const [dr, dc] of directions) {
    let newRow = row + dr;
    let newCol = col + dc;

    while (isInBounds(newRow, newCol)) {
      const target = board[newRow][newCol];
      if (target === null) {
        moves.push({ row: newRow, col: newCol });
      } else {
        if (target.color !== piece.color) {
          moves.push({ row: newRow, col: newCol });
        }
        break;
      }
      newRow += dr;
      newCol += dc;
    }
  }

  return moves;
}

function getBishopMoves(board: Board, position: Position, piece: Piece): Position[] {
  const directions: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  return getSlidingMoves(board, position, piece, directions);
}

function getRookMoves(board: Board, position: Position, piece: Piece): Position[] {
  const directions: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  return getSlidingMoves(board, position, piece, directions);
}

function getQueenMoves(board: Board, position: Position, piece: Piece): Position[] {
  const directions: [number, number][] = [
    [-1, -1], [-1, 1], [1, -1], [1, 1],
    [-1, 0],  [1, 0],  [0, -1], [0, 1],
  ];
  return getSlidingMoves(board, position, piece, directions);
}

function getKingMoves(board: Board, position: Position, piece: Piece): Position[] {
  const moves: Position[] = [];
  const { row, col } = position;

  const offsets: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0,  -1],           [0,  1],
    [1,  -1], [1,  0], [1,  1],
  ];

  for (const [dr, dc] of offsets) {
    const newRow = row + dr;
    const newCol = col + dc;
    if (isInBounds(newRow, newCol)) {
      const target = board[newRow][newCol];
      if (target === null || target.color !== piece.color) {
        moves.push({ row: newRow, col: newCol });
      }
    }
  }

  return moves;
}

export function getPseudoLegalMoves(board: Board, position: Position, piece: Piece): Position[] {
  if (!board || !position || !piece) {
    throw new TypeError('board, position, and piece must all be provided');
  }

  const { row, col } = position;

  if (!isInBounds(row, col)) {
    throw new Error(`Position (${row}, ${col}) is out of bounds`);
  }

  switch (piece.type) {
    case 'pawn':
      return getPawnMoves(board, position, piece);
    case 'knight':
      return getKnightMoves(board, position, piece);
    case 'bishop':
      return getBishopMoves(board, position, piece);
    case 'rook':
      return getRookMoves(board, position, piece);
    case 'queen':
      return getQueenMoves(board, position, piece);
    case 'king':
      return getKingMoves(board, position, piece);
    default:
      throw new Error(`Unknown piece type: ${(piece as Piece).type}`);
  }
}