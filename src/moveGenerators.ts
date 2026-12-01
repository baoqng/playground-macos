// bloom-deps:

import {
  Board,
  Move,
  MoveType,
  Piece,
  PieceColor,
  PieceType,
  Position,
} from './types';
import {
  getPieceAt,
  isPositionValid,
} from './boardUtils';

function isOpponent(piece: Piece, color: PieceColor): boolean {
  return piece.color !== color;
}

function createMove(
  from: Position,
  to: Position,
  piece: Piece,
  moveType: MoveType,
  capturedPiece?: Piece
): Move {
  const move: Move = {
    from: { ...from },
    to: { ...to },
    piece,
    moveType,
  };
  if (capturedPiece !== undefined) {
    move.capturedPiece = capturedPiece;
  }
  return move;
}

export function getPawnMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  if (!board) {
    throw new TypeError('board must not be null or undefined');
  }
  if (!position) {
    throw new TypeError('position must not be null or undefined');
  }
  if (!color) {
    throw new TypeError('color must not be null or undefined');
  }

  const moves: Move[] = [];
  const piece = getPieceAt(board, position);

  if (!piece) {
    return moves;
  }

  const direction = color === PieceColor.White ? -1 : 1;
  const startRow = color === PieceColor.White ? 6 : 1;
  const promotionRow = color === PieceColor.White ? 0 : 7;

  // Single step forward
  const oneStep: Position = { row: position.row + direction, col: position.col };
  if (isPositionValid(oneStep)) {
    const targetPiece = getPieceAt(board, oneStep);
    if (!targetPiece) {
      if (oneStep.row === promotionRow) {
        const promotionTypes = [
          PieceType.Queen,
          PieceType.Rook,
          PieceType.Bishop,
          PieceType.Knight,
        ];
        for (const promotionPiece of promotionTypes) {
          const move = createMove(position, oneStep, piece, MoveType.PawnPromotion);
          move.promotionPiece = promotionPiece;
          moves.push(move);
        }
      } else {
        moves.push(createMove(position, oneStep, piece, MoveType.Normal));
      }

      // Double step from starting position
      if (position.row === startRow) {
        const twoStep: Position = { row: position.row + 2 * direction, col: position.col };
        if (isPositionValid(twoStep)) {
          const twoStepTarget = getPieceAt(board, twoStep);
          if (!twoStepTarget) {
            moves.push(createMove(position, twoStep, piece, MoveType.Normal));
          }
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [position.col - 1, position.col + 1];
  for (const captureCol of captureCols) {
    const capturePos: Position = { row: position.row + direction, col: captureCol };
    if (isPositionValid(capturePos)) {
      const targetPiece = getPieceAt(board, capturePos);
      if (targetPiece && isOpponent(targetPiece, color)) {
        if (capturePos.row === promotionRow) {
          const promotionTypes = [
            PieceType.Queen,
            PieceType.Rook,
            PieceType.Bishop,
            PieceType.Knight,
          ];
          for (const promotionPiece of promotionTypes) {
            const move = createMove(position, capturePos, piece, MoveType.PawnPromotion, targetPiece);
            move.promotionPiece = promotionPiece;
            moves.push(move);
          }
        } else {
          moves.push(createMove(position, capturePos, piece, MoveType.Capture, targetPiece));
        }
      }
    }
  }

  return moves;
}

export function getRookMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  if (!board) {
    throw new TypeError('board must not be null or undefined');
  }
  if (!position) {
    throw new TypeError('position must not be null or undefined');
  }
  if (!color) {
    throw new TypeError('color must not be null or undefined');
  }

  const moves: Move[] = [];
  const piece = getPieceAt(board, position);

  if (!piece) {
    return moves;
  }

  const directions = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];

  for (const dir of directions) {
    let current: Position = { row: position.row + dir.row, col: position.col + dir.col };
    while (isPositionValid(current)) {
      const targetPiece = getPieceAt(board, current);
      if (!targetPiece) {
        moves.push(createMove(position, current, piece, MoveType.Normal));
      } else {
        if (isOpponent(targetPiece, color)) {
          moves.push(createMove(position, current, piece, MoveType.Capture, targetPiece));
        }
        break;
      }
      current = { row: current.row + dir.row, col: current.col + dir.col };
    }
  }

  return moves;
}

export function getBishopMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  if (!board) {
    throw new TypeError('board must not be null or undefined');
  }
  if (!position) {
    throw new TypeError('position must not be null or undefined');
  }
  if (!color) {
    throw new TypeError('color must not be null or undefined');
  }

  const moves: Move[] = [];
  const piece = getPieceAt(board, position);

  if (!piece) {
    return moves;
  }

  const directions = [
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];

  for (const dir of directions) {
    let current: Position = { row: position.row + dir.row, col: position.col + dir.col };
    while (isPositionValid(current)) {
      const targetPiece = getPieceAt(board, current);
      if (!targetPiece) {
        moves.push(createMove(position, current, piece, MoveType.Normal));
      } else {
        if (isOpponent(targetPiece, color)) {
          moves.push(createMove(position, current, piece, MoveType.Capture, targetPiece));
        }
        break;
      }
      current = { row: current.row + dir.row, col: current.col + dir.col };
    }
  }

  return moves;
}

export function getQueenMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  if (!board) {
    throw new TypeError('board must not be null or undefined');
  }
  if (!position) {
    throw new TypeError('position must not be null or undefined');
  }
  if (!color) {
    throw new TypeError('color must not be null or undefined');
  }

  const piece = getPieceAt(board, position);
  if (!piece) {
    return [];
  }

  const rookMoves = getRookMoves(board, position, color);
  const bishopMoves = getBishopMoves(board, position, color);

  return [...rookMoves, ...bishopMoves];
}

export function getKnightMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  if (!board) {
    throw new TypeError('board must not be null or undefined');
  }
  if (!position) {
    throw new TypeError('position must not be null or undefined');
  }
  if (!color) {
    throw new TypeError('color must not be null or undefined');
  }

  const moves: Move[] = [];
  const piece = getPieceAt(board, position);

  if (!piece) {
    return moves;
  }

  const offsets = [
    { row: -2, col: -1 },
    { row: -2, col: 1 },
    { row: -1, col: -2 },
    { row: -1, col: 2 },
    { row: 1, col: -2 },
    { row: 1, col: 2 },
    { row: 2, col: -1 },
    { row: 2, col: 1 },
  ];

  for (const offset of offsets) {
    const target: Position = { row: position.row + offset.row, col: position.col + offset.col };
    if (isPositionValid(target)) {
      const targetPiece = getPieceAt(board, target);
      if (!targetPiece) {
        moves.push(createMove(position, target, piece, MoveType.Normal));
      } else if (isOpponent(targetPiece, color)) {
        moves.push(createMove(position, target, piece, MoveType.Capture, targetPiece));
      }
    }
  }

  return moves;
}

export function getKingMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  if (!board) {
    throw new TypeError('board must not be null or undefined');
  }
  if (!position) {
    throw new TypeError('position must not be null or undefined');
  }
  if (!color) {
    throw new TypeError('color must not be null or undefined');
  }

  const moves: Move[] = [];
  const piece = getPieceAt(board, position);

  if (!piece) {
    return moves;
  }

  const offsets = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  for (const offset of offsets) {
    const target: Position = { row: position.row + offset.row, col: position.col + offset.col };
    if (isPositionValid(target)) {
      const targetPiece = getPieceAt(board, target);
      if (!targetPiece) {
        moves.push(createMove(position, target, piece, MoveType.Normal));
      } else if (isOpponent(targetPiece, color)) {
        moves.push(createMove(position, target, piece, MoveType.Capture, targetPiece));
      }
    }
  }

  return moves;
}

export function getPseudoLegalMoves(board: Board, position: Position): Move[] {
  if (!board) {
    throw new TypeError('board must not be null or undefined');
  }
  if (!position) {
    throw new TypeError('position must not be null or undefined');
  }

  const piece = getPieceAt(board, position);

  if (!piece) {
    return [];
  }

  const { type, color } = piece;

  switch (type) {
    case PieceType.Pawn:
      return getPawnMoves(board, position, color);
    case PieceType.Rook:
      return getRookMoves(board, position, color);
    case PieceType.Bishop:
      return getBishopMoves(board, position, color);
    case PieceType.Queen:
      return getQueenMoves(board, position, color);
    case PieceType.Knight:
      return getKnightMoves(board, position, color);
    case PieceType.King:
      return getKingMoves(board, position, color);
    default:
      return [];
  }
}