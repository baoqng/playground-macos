// bloom-deps:
import { Board, Position, Move, Piece } from './types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function getPieceAt(board: Board, row: number, col: number): Piece | null {
  if (!isInBounds(row, col)) return null;
  return board[row][col];
}

function isOpponent(piece: Piece, color: string): boolean {
  return piece.color !== color;
}

function generatePawnMoves(board: Board, position: Position): Move[] {
  const { row, col } = position;
  const piece = board[row][col];
  if (!piece) return [];

  const moves: Move[] = [];
  const { color } = piece;

  // White moves up (decreasing row), Black moves down (increasing row)
  // Convention: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // White occupies rows 6-7, Black occupies rows 0-1
  const direction = color === 'white' ? -1 : 1;
  const startRow = color === 'white' ? 6 : 1;

  // Single advance
  const oneStep = row + direction;
  if (isInBounds(oneStep, col) && getPieceAt(board, oneStep, col) === null) {
    moves.push({
      from: { row, col },
      to: { row: oneStep, col },
      capturedPiece: null,
    });

    // Double advance from start row
    const twoStep = row + direction * 2;
    if (row === startRow && isInBounds(twoStep, col) && getPieceAt(board, twoStep, col) === null) {
      moves.push({
        from: { row, col },
        to: { row: twoStep, col },
        capturedPiece: null,
      });
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    if (isInBounds(oneStep, captureCol)) {
      const target = getPieceAt(board, oneStep, captureCol);
      if (target !== null && isOpponent(target, color)) {
        moves.push({
          from: { row, col },
          to: { row: oneStep, col: captureCol },
          capturedPiece: target,
        });
      }
    }
  }

  // En passant is handled in a separate module per task description
  // but per REQUIRED pattern we include the structure for it
  // (no enPassantTarget available here — that's in GameState, not Board+Position)

  return moves;
}

function generateRookMoves(board: Board, position: Position): Move[] {
  const { row, col } = position;
  const piece = board[row][col];
  if (!piece) return [];

  const moves: Move[] = [];
  const { color } = piece;
  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  for (const { dr, dc } of directions) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const target = getPieceAt(board, r, c);
      if (target === null) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: null,
        });
      } else if (isOpponent(target, color)) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: target,
        });
        break;
      } else {
        // Friendly piece — blocked
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

function generateKnightMoves(board: Board, position: Position): Move[] {
  const { row, col } = position;
  const piece = board[row][col];
  if (!piece) return [];

  const moves: Move[] = [];
  const { color } = piece;
  const offsets = [
    { dr: -2, dc: -1 },
    { dr: -2, dc: 1 },
    { dr: -1, dc: -2 },
    { dr: -1, dc: 2 },
    { dr: 1, dc: -2 },
    { dr: 1, dc: 2 },
    { dr: 2, dc: -1 },
    { dr: 2, dc: 1 },
  ];

  for (const { dr, dc } of offsets) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const target = getPieceAt(board, r, c);
      if (target === null) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: null,
        });
      } else if (isOpponent(target, color)) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: target,
        });
      }
    }
  }

  return moves;
}

function generateBishopMoves(board: Board, position: Position): Move[] {
  const { row, col } = position;
  const piece = board[row][col];
  if (!piece) return [];

  const moves: Move[] = [];
  const { color } = piece;
  const directions = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  for (const { dr, dc } of directions) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const target = getPieceAt(board, r, c);
      if (target === null) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: null,
        });
      } else if (isOpponent(target, color)) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: target,
        });
        break;
      } else {
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

function generateQueenMoves(board: Board, position: Position): Move[] {
  return [
    ...generateRookMoves(board, position),
    ...generateBishopMoves(board, position),
  ];
}

function generateKingMoves(board: Board, position: Position): Move[] {
  const { row, col } = position;
  const piece = board[row][col];
  if (!piece) return [];

  const moves: Move[] = [];
  const { color } = piece;
  const offsets = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 0 },
    { dr: -1, dc: 1 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 0 },
    { dr: 1, dc: 1 },
  ];

  for (const { dr, dc } of offsets) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const target = getPieceAt(board, r, c);
      if (target === null) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: null,
        });
      } else if (isOpponent(target, color)) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: target,
        });
      }
    }
  }

  return moves;
}

export function getPseudoLegalMoves(board: Board, position: Position): Move[] {
  if (!board || !position) {
    throw new TypeError('board and position are required');
  }

  const { row, col } = position;

  if (
    typeof row !== 'number' ||
    typeof col !== 'number' ||
    !isInBounds(row, col)
  ) {
    throw new Error(`Position (${row}, ${col}) is out of bounds`);
  }

  const piece = board[row][col];

  if (!piece) {
    return [];
  }

  switch (piece.type) {
    case 'pawn':
      return generatePawnMoves(board, position);
    case 'rook':
      return generateRookMoves(board, position);
    case 'knight':
      return generateKnightMoves(board, position);
    case 'bishop':
      return generateBishopMoves(board, position);
    case 'queen':
      return generateQueenMoves(board, position);
    case 'king':
      return generateKingMoves(board, position);
    default:
      return [];
  }
}