// bloom-deps:
import { Board, Color, Piece, PieceType, Position } from './types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function getPiece(board: Board, row: number, col: number): Piece | null {
  if (!isInBounds(row, col)) return null;
  return board[row][col];
}

function isEmpty(board: Board, row: number, col: number): boolean {
  return isInBounds(row, col) && board[row][col] === null;
}

function isEnemy(board: Board, row: number, col: number, color: Color): boolean {
  if (!isInBounds(row, col)) return false;
  const piece = board[row][col];
  return piece !== null && piece.color !== color;
}

export function getPawnMoves(board: Board, position: Position): Position[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece || piece.type !== PieceType.Pawn) return [];

  const moves: Position[] = [];
  const { color } = piece;

  // White pawns move up (decreasing row), Black pawns move down (increasing row)
  // row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  const direction = color === Color.White ? -1 : 1;
  const startRow = color === Color.White ? 6 : 1;

  // Single step forward
  const oneStep = row + direction;
  if (isInBounds(oneStep, col) && isEmpty(board, oneStep, col)) {
    moves.push({ row: oneStep, col });

    // Double step from starting rank
    const twoStep = row + 2 * direction;
    if (row === startRow && isInBounds(twoStep, col) && isEmpty(board, twoStep, col)) {
      moves.push({ row: twoStep, col });
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    if (isInBounds(oneStep, captureCol) && isEnemy(board, oneStep, captureCol, color)) {
      moves.push({ row: oneStep, col: captureCol });
    }
  }

  // Note: en passant is handled in a separate module per acceptance criteria

  return moves;
}

export function getRookMoves(board: Board, position: Position): Position[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece || piece.type !== PieceType.Rook) return [];

  const moves: Position[] = [];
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
      const target = board[r][c];
      if (target === null) {
        moves.push({ row: r, col: c });
      } else if (target.color !== color) {
        moves.push({ row: r, col: c });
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

export function getKnightMoves(board: Board, position: Position): Position[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece || piece.type !== PieceType.Knight) return [];

  const moves: Position[] = [];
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
      const target = board[r][c];
      if (target === null || target.color !== color) {
        moves.push({ row: r, col: c });
      }
    }
  }

  return moves;
}

export function getBishopMoves(board: Board, position: Position): Position[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece || piece.type !== PieceType.Bishop) return [];

  const moves: Position[] = [];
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
      const target = board[r][c];
      if (target === null) {
        moves.push({ row: r, col: c });
      } else if (target.color !== color) {
        moves.push({ row: r, col: c });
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

export function getQueenMoves(board: Board, position: Position): Position[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece || piece.type !== PieceType.Queen) return [];

  const moves: Position[] = [];
  const { color } = piece;
  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  for (const { dr, dc } of directions) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const target = board[r][c];
      if (target === null) {
        moves.push({ row: r, col: c });
      } else if (target.color !== color) {
        moves.push({ row: r, col: c });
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

export function getKingMoves(board: Board, position: Position): Position[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece || piece.type !== PieceType.King) return [];

  const moves: Position[] = [];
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
      const target = board[r][c];
      if (target === null || target.color !== color) {
        moves.push({ row: r, col: c });
      }
    }
  }

  // Note: castling is handled in a separate module per acceptance criteria

  return moves;
}

export function getPseudoLegalMoves(board: Board, position: Position): Position[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece) return [];

  switch (piece.type) {
    case PieceType.Pawn:
      return getPawnMoves(board, position);
    case PieceType.Rook:
      return getRookMoves(board, position);
    case PieceType.Knight:
      return getKnightMoves(board, position);
    case PieceType.Bishop:
      return getBishopMoves(board, position);
    case PieceType.Queen:
      return getQueenMoves(board, position);
    case PieceType.King:
      return getKingMoves(board, position);
    default:
      return [];
  }
}