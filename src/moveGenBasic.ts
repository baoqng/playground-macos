// bloom-deps:
import { Board, Color, Piece, PieceType, Position } from './types';
import { getPieceAt, isInBounds } from './board';

export function getSlidingMoves(
  board: Board,
  pos: Position,
  color: Color,
  directions: [number, number][]
): Position[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a valid Board');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a valid Position');
  }
  if (typeof color !== 'string') {
    throw new TypeError('color must be a valid Color');
  }
  if (!Array.isArray(directions)) {
    throw new TypeError('directions must be an array');
  }

  const moves: Position[] = [];

  for (const [dr, dc] of directions) {
    let r = pos.row + dr;
    let c = pos.col + dc;

    while (isInBounds({ row: r, col: c })) {
      const target = getPieceAt(board, { row: r, col: c });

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

export function getPawnMoves(
  board: Board,
  pos: Position,
  color: Color
): Position[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a valid Board');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a valid Position');
  }
  if (typeof color !== 'string') {
    throw new TypeError('color must be a valid Color');
  }

  const moves: Position[] = [];

  // White pawns move from row 6 toward row 0 (direction = -1)
  // Black pawns move from row 1 toward row 7 (direction = +1)
  const direction = color === Color.White ? -1 : 1;
  const startRow = color === Color.White ? 6 : 1;

  const { row, col } = pos;

  // Single step forward
  const oneStep: Position = { row: row + direction, col };
  if (isInBounds(oneStep)) {
    const blockingPiece = getPieceAt(board, oneStep);
    if (blockingPiece === null) {
      moves.push(oneStep);

      // Double step from start row
      if (row === startRow) {
        const twoStep: Position = { row: row + 2 * direction, col };
        if (isInBounds(twoStep)) {
          const blockingPiece2 = getPieceAt(board, twoStep);
          if (blockingPiece2 === null) {
            moves.push(twoStep);
          }
        }
      }
    }
  }

  // Diagonal captures
  for (const dc of [-1, 1]) {
    const capturePos: Position = { row: row + direction, col: col + dc };
    if (isInBounds(capturePos)) {
      const targetPiece = getPieceAt(board, capturePos);
      if (targetPiece !== null && targetPiece.color !== color) {
        moves.push(capturePos);
      }
    }
  }

  return moves;
}

export function getRookMoves(
  board: Board,
  pos: Position,
  color: Color
): Position[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a valid Board');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a valid Position');
  }
  if (typeof color !== 'string') {
    throw new TypeError('color must be a valid Color');
  }

  const directions: [number, number][] = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];

  return getSlidingMoves(board, pos, color, directions);
}

export function getKnightMoves(
  board: Board,
  pos: Position,
  color: Color
): Position[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a valid Board');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a valid Position');
  }
  if (typeof color !== 'string') {
    throw new TypeError('color must be a valid Color');
  }

  const moves: Position[] = [];
  const { row, col } = pos;

  const offsets: [number, number][] = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];

  for (const [dr, dc] of offsets) {
    const target: Position = { row: row + dr, col: col + dc };
    if (isInBounds(target)) {
      const piece = getPieceAt(board, target);
      if (piece === null || piece.color !== color) {
        moves.push(target);
      }
    }
  }

  return moves;
}

export function getBishopMoves(
  board: Board,
  pos: Position,
  color: Color
): Position[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a valid Board');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a valid Position');
  }
  if (typeof color !== 'string') {
    throw new TypeError('color must be a valid Color');
  }

  const directions: [number, number][] = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];

  return getSlidingMoves(board, pos, color, directions);
}

export function getQueenMoves(
  board: Board,
  pos: Position,
  color: Color
): Position[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a valid Board');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a valid Position');
  }
  if (typeof color !== 'string') {
    throw new TypeError('color must be a valid Color');
  }

  const directions: [number, number][] = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];

  return getSlidingMoves(board, pos, color, directions);
}

export function getKingBasicMoves(
  board: Board,
  pos: Position,
  color: Color
): Position[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a valid Board');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a valid Position');
  }
  if (typeof color !== 'string') {
    throw new TypeError('color must be a valid Color');
  }

  const moves: Position[] = [];
  const { row, col } = pos;

  const offsets: [number, number][] = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ];

  for (const [dr, dc] of offsets) {
    const target: Position = { row: row + dr, col: col + dc };
    if (isInBounds(target)) {
      const piece = getPieceAt(board, target);
      if (piece === null || piece.color !== color) {
        moves.push(target);
      }
    }
  }

  return moves;
}

export function getPseudoLegalMoves(
  board: Board,
  pos: Position,
  piece: Piece
): Position[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a valid Board');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a valid Position');
  }
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a valid Piece');
  }

  const { type, color } = piece;

  switch (type) {
    case PieceType.Pawn:
      return getPawnMoves(board, pos, color);
    case PieceType.Rook:
      return getRookMoves(board, pos, color);
    case PieceType.Knight:
      return getKnightMoves(board, pos, color);
    case PieceType.Bishop:
      return getBishopMoves(board, pos, color);
    case PieceType.Queen:
      return getQueenMoves(board, pos, color);
    case PieceType.King:
      return getKingBasicMoves(board, pos, color);
    default:
      throw new Error(`Unknown piece type: ${type}`);
  }
}